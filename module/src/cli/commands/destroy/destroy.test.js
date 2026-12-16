import { describe, expect, it } from '@jest/globals';
import { Command } from 'commander';

import buildDestroyCommand from './destroy.js';

describe('destroy command', () => {
  it('returns an instance of command', () => {
    expect(buildDestroyCommand()).toBeInstanceOf(Command);
  });
});
