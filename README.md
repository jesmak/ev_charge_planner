# EV charge planner

Home Assistant integration that decides when an electric car charges, by price, by a schedule or as you say, with the
charger and the car you already have in Home Assistant.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

## What is it?

EV charge planner starts and stops charging through a switch or through actions of your own, so it works with any
charger or car that Home Assistant can control. It has four charging modes:

- **By price** charges when electricity is under a limit you set
- **Always on** charges whenever the car is plugged in
- **Blocked** never charges
- **Scheduled** has the car ready by a time at the lowest cost, or charges between two times

Everything besides the charger is optional. With no electricity price the planner still follows a schedule, and with no
data of the car it charges by energy or by time. When the car's battery level and the energy of a full charge are known,
a target can be a battery level. Coming prices let it choose the cheapest quarter hours in advance.

A hard price cap can be turned on besides the limit. At or above it nothing charges in the by price and scheduled modes,
and in always on when you choose so. That lets a ready-by plan stay on every night without a costly one getting through,
and the price limit stay low for daytime charging. A charge the car starts by itself is stopped at once in the by price
and blocked modes, and in always on when the cap holds it. The scheduled mode stops it at its next check, as stopping it
there would take what the plan charged.

Charging control can be turned off with a switch. The planner then sends no commands, changes no modes and leaves the
charger as it is, until control is turned on again.

It checks that the charger does what it was told, tries again and runs a fallback when it doesn't. It also keeps every
charge with its energy and cost.

A dashboard card, the [EV charge card](#ev-charge-card), comes with the integration.

## Installation

### With the Marketplace

1. Open Settings › Marketplace, choose Add from link and paste `https://github.com/jesmak/ev_charge_planner`
2. Open EV charge planner in the Marketplace and choose Install
3. Restart Home Assistant
4. In Settings, open Devices & services, add an integration and choose EV charge planner

### Manual

1. Copy `custom_components/ev_charge_planner` from the source code of the [latest release][releases] to the
   `config/custom_components` folder of your Home Assistant installation
2. Restart Home Assistant
3. In Settings, open Devices & services, add an integration and choose EV charge planner

## Settings

Each charger is an entry of its own. Every setting besides the name can be changed later from the entry's options.

### Charger

| Name                                                 | Type    | Description                                                                                                                          | Default       |
| ---------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------- |
| Name                                                 | text    | Such as the name of the car or the charger                                                                                           | required      |
| How charging is controlled                           | choice  | With a switch, or with actions you define on the next page                                                                           | with a switch |
| Charging switch                                      | entity  | The switch that allows charging when on and prevents it when off                                                                     |               |
| Whether the car is charging                          | entity  | If left empty, it is worked out from the charging power. Without a power sensor, charging is assumed to start whenever it is allowed |               |
| Charging power sensor                                | entity  | The power the car is charging at                                                                                                     |               |
| Charged energy sensor                                | entity  | A total that keeps growing, or one that resets at the start of every charge. If left empty, the energy is calculated from the power  |               |
| Whether the battery is full                          | entity  | When the battery is full, charging stopping isn't treated as a fault                                                                 |               |
| Charging doesn't start automatically when plugged in | boolean | Sends a charging command after the cable is plugged in, for chargers that don't start on their own                                   | off           |
| How often to check the charger                       | minutes | If the charger isn't in the state it should be in, it is put back                                                                    | 25            |
| Fallback if charging doesn't start, or stop          | actions | Run after three failed attempts, such as starting through the car's own integration                                                  |               |
| Starting charging, stopping charging                 | actions | With control of your own, what to do to start and to stop                                                                            |               |
| Whether charging is allowed                          | entity  | With control of your own, used to check whether the start or the stop worked                                                         |               |

An entity that tells something can be a binary sensor, or any entity with the states that count as yes listed beside it.

### Car

| Name                                       | Type    | Description                                                                                     | Default |
| ------------------------------------------ | ------- | ----------------------------------------------------------------------------------------------- | ------- |
| Whether the car is plugged in              | entity  | If left empty, the car is assumed to be always plugged in                                       |         |
| Car's location                             | entity  | Needed for changing the mode when the car leaves the home location                              |         |
| Home location                              | entity  | The zone where the car is charged                                                               | Home    |
| Battery level                              | entity  | The sensor that shows the battery level in percent                                              |         |
| Energy for a full charge                   | number  | How much energy the charger gives from empty to full, slightly more than the battery's capacity |         |
| Calculate the battery level while charging | boolean | For a car that doesn't update its battery level while charging                                  | off     |
| Time for the battery level to update       | minutes | How long to wait after plugging in before calculating the battery level                         | 15      |

### Price

| Name                                   | Type    | Description                                                                                                                | Default  |
| -------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- | -------- |
| Where the electricity price comes from | choice  | Not used, a fixed price, or a sensor                                                                                       | not used |
| Fixed price                            | number  | Price of one kilowatt-hour                                                                                                 |          |
| Electricity price sensor               | entity  | The price right now. Coming prices are read from its attributes                                                            |          |
| Price unit                             | choice  | Whether the price is in the currency, such as euros, or in hundredths, such as cents                                       | currency |
| Hard price cap                         | boolean | At or above the cap nothing charges in the by price and scheduled modes, or in always on when chosen. Needs a price sensor | off      |

Coming prices are read from `prices_today` and `prices_tomorrow`, with `time` and `price` in each row, or from
`raw_today` and `raw_tomorrow`, with `start` and `value`. The form tells which prices it found. A sensor without them
can be followed by a price limit, but the cheapest times can't be chosen in advance.

### Planning

| Name                                | Type    | Description                                                                                                           | Default |
| ----------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------- | ------- |
| Car's charging power                | number  | The power the car really charges at, often less than the charger's maximum                                            |         |
| Learn the charging power            | boolean | Calculated from earlier charges, needs the charger's power or energy                                                  |         |
| Shortest continuous charge          | minutes | Keeps scheduled charging from being split into pieces shorter than this                                               | 15      |
| Spare time before the ready-by time | minutes | How long before the ready-by time charging should be done                                                             | 15      |
| Charge without a price from, until  | time    | When the car may charge even if the price isn't known. Left empty, it never does. The same time in both means all day |         |

## Entities

| Entity                                                     | What it is                                                                                                   |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Charging mode                                              | By price, always on, blocked or scheduled. By price is there when there is a price                           |
| Price limit                                                | The limit of the by price mode                                                                               |
| Hard price cap                                             | With the option on, the price at or above which nothing charges. A ready-by plan uses only quarters under it |
| Always on obeys the hard price cap                         | With the option on, whether always on stops at the cap too                                                   |
| Charging control                                           | Off leaves the charger alone, with no commands, mode changes or events                                       |
| Schedule type                                              | Ready by a time, or charge between times                                                                     |
| Ready by, Charging starts, Charging ends                   | The schedule's times                                                                                         |
| Charging target                                            | A battery level, charged energy or charging time, the ones that can be calculated                            |
| Target battery level, Energy to charge, Charging time      | The target's amount                                                                                          |
| Mode after the schedule                                    | What the mode changes to when the schedule is done                                                           |
| Always on when the car leaves, Blocked when the car leaves | What the mode changes to when the car leaves the home location, when its location is known                   |
| Charging status                                            | What charging does and why, with the next start, the finish and the plan's energy and cost as attributes     |
| Charge energy, Charge cost                                 | The charge under way                                                                                         |
| Energy this month, Cost this month                         | The month's charges                                                                                          |
| Charger problem                                            | On when charging doesn't start or stop after the attempts, with the `reason` as an attribute                 |

## Events

The Charging event entity has two events. `session_ended` comes when a charge has ended, with its `energy` and `cost`. `target_unreachable` comes when the target can't be reached by the ready-by time, the hard price cap included, with `ready_by`.

## EV charge card

The card shows what charging does and why, its plan, the modes with their settings, the car's figures and the history.
It has two layouts, the plan over the price curve and a timeline coloured by price.
Only what there is data for is shown. Without coming prices the plan is drawn without them.

Pointing at the chart shows the quarter's price and what the plan does in it. The modes stay on one line at every width,
with an icon and a text, the text alone or the icon alone, whichever fits.

The button in the header turns charging control on and off. While it is off, the card shows what the charger does by
itself, and the modes can't be chosen. The cog beside it opens the price limit and the hard price cap, which are
seldom changed. With the cap on, the chart draws it as a line of its own.

Choosing the scheduled mode opens its settings first, and it is taken into use from there, so a schedule left from
last time doesn't start before it has been checked.

### Card options

The card has a visual editor. Add **EV charging** from the card picker and choose the charger. The options can also be
written by hand, and `height_mode`, `height` and `max_height` only by hand. In a sections view the layout tab sets the
card's height. They are for where there is no layout tab, such as a masonry or panel view, or a stack or other card
the card is inside, even in a sections view.

| Name               | Type    | Description                                                                                                                                                                                                | Default  |
| ------------------ | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `type`             | string  | `custom:ev-charge-card`                                                                                                                                                                                    | required |
| `charger`          | string  | The charger, as the id of its entry. The editor lists the chargers by name                                                                                                                                 | required |
| `style`            | string  | The layout, `chart` for the plan over the prices, or `timeline`                                                                                                                                            | `chart`  |
| `car_entities`     | list    | Any entities, shown as the car's figures. Each is an entity id, or an `entity` with [options of its own](#car-figures)                                                                                     |          |
| `show_status`      | boolean | What charging does and why                                                                                                                                                                                 | true     |
| `show_battery`     | boolean | A bar of the battery level with the target, when the level is known. It takes the place of the progress bar while charging                                                                                 | true     |
| `show_progress`    | boolean | The energy and cost so far and expected, while charging                                                                                                                                                    | true     |
| `show_plan`        | boolean | The plan's energy and cost, while not charging                                                                                                                                                             | true     |
| `show_chart`       | boolean | The chart or the timeline                                                                                                                                                                                  | true     |
| `show_legend`      | boolean | The chart's legend                                                                                                                                                                                         | true     |
| `show_modes`       | boolean | The charging modes                                                                                                                                                                                         | true     |
| `show_settings`    | boolean | The mode's settings                                                                                                                                                                                        | true     |
| `show_car`         | boolean | The car's figures                                                                                                                                                                                          | true     |
| `show_session`     | boolean | The figures of the charge under way, or of the last one and the month                                                                                                                                      | true     |
| `show_history`     | boolean | The history of charges                                                                                                                                                                                     | true     |
| `history`          | string  | Where the history is. `button` opens it in a popup, `card` has it in the card                                                                                                                              | `card`   |
| `history_days`     | number  | The days in the history, up to 60                                                                                                                                                                          | 14       |
| `height_mode`      | string  | How tall the card is. `auto` fits its content, `fixed` keeps it at `height`, `max` lets it grow up to `max_height`. Held, everything under the status scrolls. Rows set in the layout tab are used instead | `auto`   |
| `height`           | number  | The card's height in pixels, for `fixed`                                                                                                                                                                   |          |
| `max_height`       | number  | The card's greatest height in pixels, for `max`                                                                                                                                                            |          |
| `row_step`         | string  | How the card rounds its height on automatic rows in a sections view. `full` rounds it up to whole rows, `half` to half rows                                                                                | `full`   |
| `scroll_indicator` | string  | How a held card shows that there is more. `both` fades the edges and shows a thin scrollbar, `fade` only fades, `scrollbar` only shows the scrollbar                                                       | `both`   |

A card of nothing but the history is one with the other parts switched off.

#### Car figures

| Name          | Type   | Description                                                                                                                      | Default           |
| ------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| `entity`      | string | The entity                                                                                                                       | required          |
| `name`        | string | The name to show it with                                                                                                         | the entity's name |
| `chart_hours` | number | Draws a numeric entity's recorded states behind the figure over as many latest hours, up to 100. A mouse on it shows past values | no chart          |

A chart is scaled to its own values, a percentage's to 0–100.

The colour of charging is the theme's `--success-color`, or its `--ev-charge-color`.

## Examples

A notice when charging has a problem:

```yaml
triggers:
  - trigger: state
    entity_id: binary_sensor.example_car_charger_problem
    to: "on"
actions:
  - action: notify.notify
    data:
      message: The charger isn't doing what it should
```

The card with the timeline and the history behind a button:

```yaml
type: custom:ev-charge-card
charger: 01JEXAMPLECHARGER00000000
style: timeline
history: button
car_entities:
  - entity: sensor.example_car_range
    name: Range
    chart_hours: 48
  - lock.example_car
```

## Data

Everything is calculated in Home Assistant from your own entities. Nothing is sent anywhere. Charges are kept in Home
Assistant's storage.

## Translating

The integration's texts are in `custom_components/ev_charge_planner/translations/`, one JSON file per language,
named by its language code, such as `en.json` and `fi.json`. To add a language, copy `en.json` to the new language's
code and translate the values.

The card's texts are in `frontend/src/localize/languages/`, in the same way. The card finds a new file by
itself and uses it when Home Assistant is set to that language. A text left out falls back to English. A file may
name a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the language alone (`pt.json`),
and then to English.

## Development

Requires Python 3.14, the version the current Home Assistant needs.

```
python3.14 -m venv .venv
.venv/bin/pip install -r requirements_test.txt
.venv/bin/ruff check . && .venv/bin/ruff format --check . && .venv/bin/pytest
```

| Path                                                 | What it contains                                           |
| ---------------------------------------------------- | ---------------------------------------------------------- |
| `custom_components/ev_charge_planner/planner.py`     | Choosing the quarters to charge in, free of Home Assistant |
| `custom_components/ev_charge_planner/controller.py`  | A charger's modes, schedule, plan and storage              |
| `custom_components/ev_charge_planner/driver.py`      | Starting and stopping the charger, and checking it         |
| `custom_components/ev_charge_planner/learning.py`    | The learned power and the calculated battery level         |
| `custom_components/ev_charge_planner/prices.py`      | Reading a price sensor's coming prices                     |
| `custom_components/ev_charge_planner/sessions.py`    | The charges                                                |
| `custom_components/ev_charge_planner/websocket.py`   | A charger as the card reads it                             |
| `custom_components/ev_charge_planner/config_flow.py` | The settings                                               |
| `custom_components/ev_charge_planner/card.py`        | Serving the card and its dashboard resource                |
| `custom_components/ev_charge_planner/www/`           | The built card, committed                                  |
| `frontend/`                                          | The card's source, TypeScript and lit                      |
| `tests/`                                             | Tests, run with pytest and made-up chargers and prices     |

The card is a project of its own in `frontend/`, and takes its version from the integration's `manifest.json`. Its
checks need Node 22.13 or newer.

```
cd frontend
npm install
npm run check
```

`npm run check` type-checks, lints, checks the formatting, runs the tests and builds the card into
`custom_components/ev_charge_planner/www/`. A pre-commit hook refuses a built card that the staged sources don't
build to. Switch it on once per clone with `git config core.hooksPath .githooks`.

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

[![coffee](https://www.buymeacoffee.com/assets/img/custom_images/black_img.png)](https://www.buymeacoffee.com/jesmak)

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/ev_charge_planner.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/ev_charge_planner?style=for-the-badge
[releases]: https://github.com/jesmak/ev_charge_planner/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/ev_charge_planner/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Custom-orange.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=ev_charge_planner&category=integration
[license-shield]: https://img.shields.io/github/license/jesmak/ev_charge_planner.svg?style=for-the-badge
