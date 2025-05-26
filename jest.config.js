// eslint-disable-next-line @typescript-eslint/no-var-requires
const config = require('@autoscout24/typescript-presets/jest/base/jest-preset.js')

module.exports = {
  ...config,
  testEnvironment: 'node',
  modulePathIgnorePatterns: ['<rootDir>/deploy/'], // cdk tests are run separately
  testPathIgnorePatterns: ['/node_modules/'],
  coverageDirectory: 'coverage',
  collectCoverageFrom: ['**/*.ts', '**/*.tsx'],
  coverageReporters: ['lcov', 'text'],
  collectCoverage: true,
}
