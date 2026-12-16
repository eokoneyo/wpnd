import fs, { constants as FSConstants } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { InvalidArgumentError, Option } from 'commander';
import merge from 'lodash.merge';
import { validate } from 'schema-utils';

const requireFn = createRequire(import.meta.url);

const DEFAULT_CONFIG_FILE = 'wpnd.config.json';

/**
 *
 * @typedef EnvironmentConfig
 * @property {number} port
 * @property {boolean} rebuildOnStart
 * @property {boolean} skipEngineCheck
 * @property {object} db
 * @property {string} db.password
 * @property {string} db.name
 * @property {string} db.user
 */

/**
 *
 * @typedef WPNDConfig
 * @property {string} [name]
 * @property {string} [distDir]
 * @property {string} [srcDir]
 * @property {'docker' | 'podman'} engine
 * @property {EnvironmentConfig} [environment]
 * @property {object} [wpackagist]
 */

/**
 *
 * @type {WPNDConfig}
 */
const defaultConfigOptions = {
  srcDir: 'src',
  distDir: '.wpnd', // cannot leave project directory
  engine: 'docker',
  environment: {
    port: 8085,
    rebuildOnStart: false,
    skipEngineCheck: false,
    db: {
      name: 'exampledb',
      user: 'exampleuser',
      password: 'examplepass',
    },
  },
};

/**
 *
 * @param {string} configFilePath
 * @returns {WPNDConfig}
 */
export const resolveConfigValue = (configFilePath) => {
  if (!/.json$/.test(configFilePath)) {
    throw new InvalidArgumentError('Unsupported config file extension');
  }

  const isConfigPathAbsolute = /^\//.test(configFilePath);

  const configPath = path.join.apply(
    null,
    [isConfigPathAbsolute ? null : process.cwd(), configFilePath].filter(
      Boolean
    )
  );

  try {
    fs.accessSync(configPath, FSConstants.R_OK);

    const configSchema = requireFn('./schema.json');

    const parsedConfig = requireFn(configPath);

    const mergedConfig = merge(defaultConfigOptions, parsedConfig);

    validate(configSchema, mergedConfig);

    return {
      ...mergedConfig,
      srcDir: path.join(path.dirname(configPath), mergedConfig.srcDir),
      distDir: path.join(path.dirname(configPath), mergedConfig.distDir),
    };
  } catch (e) {
    // in cases where no file was found but the provided values matches the default value,
    // ignore and return the default config values
    if (e.code === 'ENOENT' && configFilePath === DEFAULT_CONFIG_FILE) {
      return {
        ...defaultConfigOptions,
        srcDir: path.join(process.cwd(), defaultConfigOptions.srcDir),
        distDir: path.join(process.cwd(), defaultConfigOptions.distDir),
      };
    }

    if (e.code === 'ENOENT') {
      throw new InvalidArgumentError(
        'Unable to find config file at path specified'
      );
    }

    throw new InvalidArgumentError(e.message);
  }
};

const configOption = new Option(
  '-c, --config <file>',
  'path to config file'
).default(DEFAULT_CONFIG_FILE);

export default configOption;
