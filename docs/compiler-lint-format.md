## Compiler flags, linting & formatting

### TypeScript

The [typescript-presets](https://github.com/AutoScout24/typescript-presets) library is used to provide compiler flags, together with linting, formatting, and testing configurations and dependencies.

All dependencies except `TypeScript` are provided by the library, so there is no need to additionally include `jest`, `prettier` or `eslint` as dependencies.

#### Compiler

The regular configuration [tsconfig.json](../tsconfig.json) is used by the IDE and for local development, while [tsconfig.prod.json](../tsconfig.prod.json) is optimized for maximum safety and used during tests & build steps. See [typescript-presets ](https://github.com/AutoScout24/typescript-presets#typescript) for more details.

#### Linting

Linting is done using [es-lint](https://eslint.org/).

#### Formatting

Formatting is done via [prettier](https://prettier.io/) for all files in the codebase, and enforced during tests as well. Formatting checks run as part of the `eslint` lint checks but can also be triggered manually:

- To automatically format your code: install the prettier plugin in your editor of choice and make sure to enable "autoformat on save".
- To manually reformat the entire codebase: run `yarn format:fix` to reformat the codebase, useful when tweaking the formatting configuration.

#### Testing

Testing is done via [jest](https://jestjs.io/en/). with the configuration handled by [typescript-presets](https://github.com/AutoScout24/typescript-presets#jest)

### CloudFormation

#### Linting

CloudFormation templates are validated using AWS CLI and [cfn-lint](https://github.com/aws-cloudformation/cfn-python-lint).
You need to have both installed locally to be able to run the `build.sh` script. `cfn-lint` has also IntelliJ IDEA and Visual Studio Code plugins. Follow the [official docs](https://github.com/aws-cloudformation/cfn-python-lint#install) for the detailed installation instructions.

#### Formatting

We do not auto-format CloudFormation templates.
