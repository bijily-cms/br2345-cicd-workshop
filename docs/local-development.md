# Local Development

## Run

- On your machine using global Node.js version:

```sh
yarn # install dependencies
yarn start # starts service and watches for changes
```

- or via `docker-compose` (simulate prod env):

```
# (optionally login to ECR if it hasn't been downloaded yet locally)
scloud account login as24dev PowerUserAccess
aws ecr get-login-password --region $AWS_REGION  | docker login --username AWS --password-stdin "038571482621.dkr.ecr.$AWS_REGION.amazonaws.com"

# Fire up stack (includes datadog statsd agent running alongside node server in non-hot-reload mode)
# Note: need to prebuild app locally first. TODO: integrate this within dockerfile as multistage build
yarn install
yarn build
docker-compose up web
```

**Automatic Restart**: The server runs via [ts-node-dev](https://github.com/whitecolor/ts-node-dev), which will automatically restart the server upon any code changes.

## Debug

A debugger runs by default on port `9229`. If you use vscode, the following [launch.json configuration](https://code.visualstudio.com/docs/editor/debugging#_launch-configurations) will create a task to attach to a running server (the one initialized via `yarn dev`) so you can use the included nodejs debugging tools.

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "attach",
      "name": "Attach to LOCAL service",
      "address": "127.0.0.1",
      "port": 9229,
      "localRoot": "${workspaceFolder}/src",
      "sourceMaps": true
    }
  ]
}
```

## Test

The test task includes, besides the `jest` tests, a pre-compilation and linting step to make sure code compiles against the production compiler flags, and formatting & linting are correct.

You can run the tests in one of the following ways

```sh
yarn run test

# or

yarn run test:watch # with watch mode, reruns tests on changes

# or

docker-compose run web /bin/sh -c 'yarn run test:watch' # in docker-compose
```

### Coverage

You can generate a code coverage report in several formats by running `yarn test --coverage`. The `yarn test:ci` task includes code coverage with the `junit` output.
