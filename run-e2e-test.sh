#!/usr/bin/env bash

START_APPLICATION_WITH_INSTRUMENTATION() {
  npm run serve:coverage

  # npm run coverage:report:html
}

START_APPLICATION_E2E_TEST() {
  npm run cypress:run:coverage

  # npm run coverage:report:text
}
