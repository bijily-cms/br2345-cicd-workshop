export AWS_DEFAULT_REGION="eu-west-1"

export SERVICE="pad-cicd-workshop"
export REPOSITORY="platform-advocates-cicd-workshop"

export VERSION="${VERSION:-local}"
export BRANCH_NAME="${BRANCH_NAME:-$(git rev-parse --abbrev-ref HEAD)}"
export DOCKER_TAG="${BRANCH_NAME//[^a-zA-Z0-9]/-}-${VERSION}"

export AWS_REGION="eu-west-1"
export ECR_ACCOUNT_ID=347998200077
export BASE_IMAGE_ACCOUNT_ID=038571482621

