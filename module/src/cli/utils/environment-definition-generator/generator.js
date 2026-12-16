import generateComposerConfig from './definitions/generate-composer-config.js';
import provisionContainerDefinition from './definitions/provision-container-definition.js';

export default async function generateEnvironmentDefinition(parsedConfig) {
  return Promise.allSettled([
    provisionContainerDefinition(parsedConfig.distDir),
    generateComposerConfig(parsedConfig),
  ]);
}
