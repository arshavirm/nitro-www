# Nitro

The official home of Nitro, a statically typed, C-like systems programming language. The site introduces the language and hosts its living reference manual at [nitro.arshavirm.com](https://nitro.arshavirm.com).

## Build the site

The homepage is `index.html`. The reference manual source and MkDocs theme live in `docs/` and `docs-theme/`; GitHub Actions builds the manual into `site/docs/` and deploys the combined site to GitHub Pages.

## Install Nitro

Install the Nitro compiler with `pipx` so the `nitro` command is available on
your PATH without mixing its dependencies into another Python environment:

```console
pipx install nitro-python
```

Install pipx first if needed.

To build locally, install Python 3.10+ and the dependencies in `requirements.txt`, then run:

```console
python -m mkdocs build --config-file mkdocs.yml
```

The generated `site/` directory is intentionally ignored by Git and is recreated by the Pages workflow.
