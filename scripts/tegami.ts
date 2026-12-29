import { tegami } from 'tegami'
import { runCli } from 'tegami/cli'
import { github } from 'tegami/plugins/github'

const paper = tegami({
  npm: {
    trustedPublish: {
      provider: 'github',
      workflow: 'publish.yml',
    },
  },
  packages: {
    castlejs: {
      prerelease: 'rc',
    },
  },
  plugins: [
    github({
      repo: 'phi-industries/castle',
      versionPr: {
        base: 'main',
      },
    }),
  ],
})

void runCli(paper).then(() => {
  process.exit(0)
})
