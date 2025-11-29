
module.exports = {
  preset: 'jest-preset-angular',
  roots: ['<rootDir>/src/'],
  testMatch: ['**/+(*.)+(spec).+(ts|js)'],
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  collectCoverage: true,
  coverageReporters: ['html'],
  coverageDirectory: "./jest-coverage",
  coveragePathIgnorePatterns: [
    "/node_modules/",
    "<rootDir>/src/app/core/service/user-mock.service.ts"
  ]
};
