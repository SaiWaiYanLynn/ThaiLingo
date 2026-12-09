import AsyncStorage from '@react-native-async-storage/async-storage';

import { getContentVersion, getPhrase, resetContent } from '@/data/content';
import { loadSavedContent, syncContent } from '@/services/contentSync';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const url = 'https://api.example.com';
const content = {
  version: 7,
  topics: [{ id: 'emergency', name: 'Emergency', order: 1 }],
  phrases: [
    { id: 'emer_help', topicId: 'emergency', thai: 'ช่วยด้วย', romanization: 'chuai duai', meaning: { en: 'Help me!' }, order: 1 },
  ],
};
const reply = (status: number, body?: unknown) =>
  jest.fn().mockResolvedValue({ status, ok: status >= 200 && status < 300, json: async () => body });

beforeEach(async () => {
  await AsyncStorage.clear();
  resetContent();
});

describe('content sync', () => {
  it('saves a download and uses it at the next launch, not immediately', async () => {
    global.fetch = reply(200, content) as unknown as typeof fetch;
    await expect(syncContent(url)).resolves.toBe('updated');
    expect(getContentVersion()).toBeNull();

    await loadSavedContent();
    expect(getContentVersion()).toBe(7);
    expect(getPhrase('emer_help')?.meaning.en).toBe('Help me!');
  });

  it('sends the saved version and keeps the copy on 304', async () => {
    global.fetch = reply(200, content) as unknown as typeof fetch;
    await syncContent(url);
    const second = reply(304);
    global.fetch = second as unknown as typeof fetch;
    await expect(syncContent(url)).resolves.toBe('unchanged');
    expect(second.mock.calls[0][1].headers).toEqual({ 'If-None-Match': '"v7"' });
  });

  it('ignores broken data and network errors, so the built-in content stays', async () => {
    global.fetch = reply(200, { version: 9, topics: [], phrases: [{}] }) as unknown as typeof fetch;
    await expect(syncContent(url)).resolves.toBe('failed');
    global.fetch = jest.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch;
    await expect(syncContent(url)).resolves.toBe('failed');
    await loadSavedContent();
    expect(getContentVersion()).toBeNull();
    expect(getPhrase('taxi_meter')).toBeDefined();
  });

  it('ignores a copy saved by another app version and downloads again', async () => {
    await AsyncStorage.setItem('thailingo:content', JSON.stringify({ ...content, bundleId: 'old-app' }));
    await loadSavedContent();
    expect(getContentVersion()).toBeNull();
    const fetchMock = reply(200, content);
    global.fetch = fetchMock as unknown as typeof fetch;
    await expect(syncContent(url)).resolves.toBe('updated');
    expect(fetchMock.mock.calls[0][1].headers).toEqual({});
  });

  it('does nothing without an API address', async () => {
    await expect(syncContent('')).resolves.toBe('skipped');
  });
});
