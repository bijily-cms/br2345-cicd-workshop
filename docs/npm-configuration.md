# NPM configuration

`npm` packages are installed via [FASt](https://docs.services.as24.tech/products/fast/) private servers instead of the public registry. The configuration file [npmrc](./.npmrc) references two environment variables that must be present in your environment for `yarn` to work correctly, `FAST_HTTPAUTH`, and `FAST_EMAIL`.

The [FASt Onboarding Docs](https://docs.services.as24.tech/onboarding/fast/) provides details on how to configure your local workstation environment.
