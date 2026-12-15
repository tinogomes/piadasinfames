FROM ruby:3.2-bullseye

# Install essential dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    git \
    curl \
    libffi-dev \
    libyaml-dev \
    zlib1g-dev \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /workspace

# Install Bundler and Jekyll
RUN gem install bundler jekyll
