/** @type {import('jest').Config} */
const config = {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: ["**/src/**/*.test.ts"],
  verbose: true,
  testTimeout: 15000,
  coverageDirectory: "./coverage",
  collectCoverageFrom: ["src/**/*.ts", "!src/**/*.test.ts"],
};

module.exports = config;