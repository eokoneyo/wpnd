import { describe, expect, it } from '@jest/globals';
import { Command } from 'commander';

import buildShellCommand from './shell.js';

describe('shell command', () => {
  it('returns an instance of command', () => {
    expect(buildShellCommand()).toBeInstanceOf(Command);
  });
});
