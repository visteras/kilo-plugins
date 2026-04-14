# Kilo Plugin

This plugin works with **Kilo CLI 7.2.5 or newer**.

## Install

1. Create the Kilo config directory:

```bash
mkdir -p ~/.config/kilo/
```

2. Copy the `plugin` folder to `~/.config/kilo/`:

```bash
cp -r plugin ~/.config/kilo/
```

3. Copy the `tui.jsonc` file to `~/.config/kilo/`:

```bash
cp tui.jsonc ~/.config/kilo/
```

4. Restart Kilo CLI if it is already running.

## Result

After this, Kilo CLI will load the plugin from `~/.config/kilo/plugin`.
