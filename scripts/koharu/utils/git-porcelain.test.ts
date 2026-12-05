import assert from 'node:assert/strict';
import test from 'node:test';

import { normalizeRemoteUrl } from './git-porcelain';

test('upstream recognizes HTTPS, SCP-style SSH and SSH URLs as the same repository', () => {
  const expected = normalizeRemoteUrl('https://github.com/su-peace/astro-supeace.git');
  for (const remote of [
    'git@github.com:su-peace/astro-supeace.git',
    'git@github.com:su-peace/astro-supeace',
    'ssh://git@github.com/su-peace/astro-supeace.git',
    'https://github.com/su-peace/astro-supeace',
    '  git@github.com:su-peace/astro-supeace.git\n',
  ]) {
    assert.equal(normalizeRemoteUrl(remote), expected, remote);
  }
});

test('upstream still rejects a different host, owner or repository', () => {
  const expected = normalizeRemoteUrl('https://github.com/su-peace/astro-supeace.git');
  for (const remote of [
    'git@gitlab.com:su-peace/astro-supeace.git',
    'git@github.com:someone/astro-supeace.git',
    'git@github.com:su-peace/another-repo.git',
  ]) {
    assert.notEqual(normalizeRemoteUrl(remote), expected, remote);
  }
});
