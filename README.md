# EV charging programs

Home Assistant integration that decides when an electric car charges, by price, by the time of the week or as you say,
with the charger and the car you already have in Home Assistant.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jesmak/ev_charge_planner/main/docs/images/dashboard-dark.png">
  <img src="https://raw.githubusercontent.com/jesmak/ev_charge_planner/main/docs/images/dashboard-light.png" width="1280" alt="A dashboard with two cars and the charges of one. The family car at 42 % waits to charge from 1:45 AM to a target of 90 %, with the cheapest quarters of the night in green on the price curve, and its range and odometer. The small car at 61 % is charging at any price, with the charge on a timeline and its power, energy and average price. The family car's last 14 days as bars coloured by price, 279.7 kWh for €34.38">
</picture>

The data in the pictures is made up.

## What is it?

EV charging programs starts and stops charging through a switch or through actions of your own, so it works with any
charger or car that Home Assistant can control. It has three charging modes:

- **Program** follows a program of yours, such as charging under a price limit by day and having the car full by morning
- **Always on** charges whenever the car is plugged in
- **Blocked** never charges

Everything besides the charger is optional. With no electricity price the planner still follows a program's times, and
with no data of the car it charges by energy or by time. When the car's battery level and the energy of a full charge are
known, a target can be a battery level. Coming prices let it choose the cheapest quarter hours in advance.

Charging control can be turned off with a switch. The planner then sends no commands, changes no modes and leaves the
charger as it is, until control is turned on again.

It checks that the charger does what it was told, tries again when it doesn't, and tells with a sensor when trying again
doesn't help. It also keeps every charge with its energy and cost.

A dashboard card, the [EV charge card](#ev-charge-card), comes with the integration.

## Installation

### With the Marketplace

1. Open Settings › Marketplace, choose Add from link and paste `https://github.com/jesmak/ev_charge_planner`
2. Open EV charging programs in the Marketplace and choose Install
3. Restart Home Assistant
4. In Settings, open Devices & services, add an integration and choose EV charging programs
5. Refresh your browser to make the EV charging card usable and visible in the card picker

### Manual

1. Copy `custom_components/ev_charging_programs` from the source code of the [latest release][releases] to the
   `config/custom_components` folder of your Home Assistant installation
2. Restart Home Assistant
3. In Settings, open Devices & services, add an integration and choose EV charging programs
4. Refresh your browser to make the EV charging card usable and visible in the card picker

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
| Starting charging, stopping charging                 | actions | With control of your own, what to do to start and to stop                                                                            |               |
| Whether charging is allowed                          | entity  | With control of your own, used to check whether the start or the stop worked                                                         |               |

An entity that tells something can be a binary sensor, or any entity with the states that count as yes listed beside it.
Whether the battery is full and whether the charger is free always need their states, for a binary sensor `on` or `off`.

When an entity in the settings is renamed, the settings follow. The entities inside your own start and stop actions don't, so change the actions yourself after renaming one.

### Car

| Name                                       | Type    | Description                                                                                                | Default |
| ------------------------------------------ | ------- | ---------------------------------------------------------------------------------------------------------- | ------- |
| Whether the car is plugged in              | entity  | If left empty, the car is assumed to be always plugged in                                                  |         |
| Whether the charger is free                | entity  | For a car that is charged elsewhere too, with the states in which no car is plugged into the charger       |         |
| Car's location                             | entity  | Needed for changing the mode when the car leaves, and for the reminder                                     |         |
| Home location                              | entity  | The zone where the car is charged                                                                          | Home    |
| Battery level                              | entity  | The sensor that shows the battery level in percent                                                         |         |
| Energy for a full charge                   | number  | How much energy the charger gives from empty to full, slightly more than the battery's capacity            |         |
| Calculate the battery level while charging | boolean | For a car that doesn't update its battery level while charging                                             | off     |
| Time for the battery level to update       | minutes | How long to wait after plugging in before calculating the battery level                                    | 15      |
| Reminder of a car left unplugged           | minutes | How long the car may be home unplugged before the `not_plugged_in` event. Left empty, there is no reminder |         |

A car's own plug sensor is on at any charger. Without knowing whether yours is free, a car plugged in elsewhere looks like
it is plugged into yours, and your charger can be reported as not responding.

A car left unplugged is one that comes home and isn't plugged in. While it is so, the status is _Home, not plugged in_ and
the card's icon blinks in red. The time is counted from the car coming home, as a car's location often tells of a trip
only when the trip is over, and unplugging at home would otherwise look like forgetting. There is no reminder when
charging is blocked or the charging control is off.

### Price

| Name                                   | Type   | Description                                                                          | Default  |
| -------------------------------------- | ------ | ------------------------------------------------------------------------------------ | -------- |
| Where the electricity price comes from | choice | Not used, a fixed price, or a sensor                                                 | not used |
| Fixed price                            | number | Price of one kilowatt-hour                                                           |          |
| Electricity price sensor               | entity | The price right now. Coming prices are read from its attributes                      |          |
| Price unit                             | choice | Whether the price is in the currency, such as euros, or in hundredths, such as cents | currency |

Coming prices are read from `prices_today` and `prices_tomorrow`, with `time` and `price` in each row, or from
`raw_today` and `raw_tomorrow`, with `start` and `value`. The form tells which prices it found. A sensor without them
can be followed by a price limit, but the cheapest times can't be chosen in advance, and what the limit lets charge isn't
known before each quarter comes.

### Planning

| Name                                | Type    | Description                                                                                                           | Default |
| ----------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------- | ------- |
| Car's charging power                | number  | The power the car really charges at, often less than the charger's maximum                                            |         |
| Learn the charging power            | boolean | Calculated from earlier charges, needs the charger's power or energy                                                  |         |
| Shortest continuous charge          | minutes | Keeps planned charging from being split into pieces shorter than this                                                 | 15      |
| Spare time before the ready-by time | minutes | How long before the ready-by time charging should be done                                                             | 15      |
| Charge without a price from, until  | time    | When the car may charge even if the price isn't known. Left empty, it never does. The same time in both means all day |         |

## Programs

There can be as many programs as you like, and one of them is in use. A program is made in the [card](#ev-charge-card). It
has a rule for all times, and periods that replace it. A period has the weekdays it starts on, its start and its end, and
one that ends before it starts goes on to the next day. Its rule is one of these:

- **Ready by the end of the period** charges to a battery level, an amount of energy or a charging time, in the cheapest
  quarters of the period. It can have a price limit, and then only quarters under it are used, also when the target is
  missed because of it
- **By price limit** charges when the price is under the limit
- **All the time** charges whatever the price
- **No charging**

Outside the periods a program charges by a price limit or not at all.

When the car leaves the home location, charging can change to always on, blocked or a chosen program, whatever was in use
before. Nothing changes unless one is chosen. The choice needs the car's location in the options.

A charge that the car starts by itself is stopped at once when it isn't wanted. In a ready-by period it is stopped at the
next check of the charger, as stopping it there would take what the plan charged.

## Entities

| Entity                             | What it is                                                                                                                                          |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Charging mode                      | Program, always on or blocked                                                                                                                       |
| Charging program                   | The program that the program mode follows. An automation can change it by its name                                                                  |
| When the car leaves                | What charging changes to when the car leaves the home location, a mode or a program by its name. Made when the car's location is set                |
| Charging control                   | Off leaves the charger alone, with no commands, mode changes or events                                                                              |
| Charging status                    | What charging does and why, with the next start, the finish, the plan's energy and cost, the price limit in force and the next target as attributes |
| Charge energy, Charge cost         | The charge under way                                                                                                                                |
| Energy this month, Cost this month | The month's charges                                                                                                                                 |
| Charger problem                    | On when charging doesn't start or stop after the attempts, with the `reason` as an attribute                                                        |

## Events

The Charging event entity has three events. `session_ended` comes when a charge has ended, with its `energy` and `cost`. `target_unreachable` comes when the target can't be reached by the end of a ready-by period, its price limit included, with `ready_by`. `not_plugged_in` comes once when the car has been home unplugged for the reminder's time, with when it `arrived`.

## EV charge card

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jesmak/ev_charge_planner/main/docs/images/ev-charge-waiting-dark.png">
  <img src="https://raw.githubusercontent.com/jesmak/ev_charge_planner/main/docs/images/ev-charge-waiting-light.png" width="400" alt="The card waiting to charge, with the battery at 42 % and a target of 90 %, a plan of 30.3 kWh for about €1.88, the price curve with the planned quarters in green, the price limit as a dashed line and the ready-by time, the three modes, the program Ready by morning, and the car's range and odometer with their charts">
</picture>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jesmak/ev_charge_planner/main/docs/images/ev-charge-charging-dark.png">
  <img src="https://raw.githubusercontent.com/jesmak/ev_charge_planner/main/docs/images/ev-charge-charging-light.png" width="400" alt="The card charging at 7.4 kW on always on, with the battery at 61 %, 12.3 of 29.0 kWh charged, the charge on a timeline whose lower half has the prices from green to red, and the charge's power, energy, finish and average price">
</picture>

The card shows what charging does and why, its plan, the modes, the programs, the car's figures and the history.
The plan is drawn over the price curve, or on a low timeline whose lower half has the prices from green to red.
Only what there is data for is shown. Without coming prices the plan is drawn on a timeline without them.

Pointing at the chart, or tapping it, shows the quarter's price and what the plan does in it. On every chart the arrow
keys move from point to point too. The modes stay on one line at every width, with an icon and a text, the text alone or
the icon alone, whichever fits.

The line under the modes has the menu of the programs, and a button that tells what the one in use does. The pencil,
shown to an administrator, opens the program for changes, with its week as a picture. The arrow in its corner leads to the
list of the programs, where a new one is made. Nothing changes before it is saved. With always on and blocked the line
says what the mode does.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jesmak/ev_charge_planner/main/docs/images/ev-charge-program-dark.png">
  <img src="https://raw.githubusercontent.com/jesmak/ev_charge_planner/main/docs/images/ev-charge-program-light.png" width="400" alt="The program Ready by morning open for changes, with the week as a picture, a period for every night that charges to 90 % by 7:00 AM under 20 c/kWh, a period for weekend afternoons that charges all the time, and a price limit of 10 c/kWh at other times">
</picture>

The car in the header has the choice of what to change to when the car leaves. It is lit when that is something else than
what is in use, and the line under the title then tells what it is.

The history has a bar for each day, as high as the day's energy and coloured by its average price, under a summary of the
energy, the cost and the average price. Pointing at a bar shows the day's figures, and pressing it shows them in the
summary until it is pressed again. In place of the bars there can be a list, where each day opens to its charges.

`layout: history` is the history alone, as a card of its own. On the whole card it opens from a button, and has the same
options there.

`layout: line` is one row with the state, the battery level and what comes next. Pressing it opens the whole card in a
dialog.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jesmak/ev_charge_planner/main/docs/images/ev-charge-line-dark.png">
  <img src="https://raw.githubusercontent.com/jesmak/ev_charge_planner/main/docs/images/ev-charge-line-light.png" width="460" alt="The card as one row, waiting, with the battery at 42 % and charging starting at 1:45 AM">
</picture>

The power button in the header turns charging control on and off. While it is off, the card shows what the charger does by
itself, and the modes can't be chosen.

The chart draws the program's price limit as a dashed line that steps where the limit changes, and the bars at it or over
it in faint red.

### Card options

The card has a visual editor. Add **EV charging** from the card picker and choose the charger. The options can also be
written by hand, and `rows` and `height` only by hand. In a sections view the layout tab sets the card's height. They are
for where there is no layout tab, such as a masonry or panel view, or a stack or other card the card is inside, even in a
sections view. A row is a row of a sections view.

| Name                  | Type    | Description                                                                                                                                                                                                                                                    | Default                                   |
| --------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `type`                | string  | `custom:ev-charge-card`                                                                                                                                                                                                                                        | required                                  |
| `charger`             | string  | The charger, as the id of its entry. The editor lists the chargers by name                                                                                                                                                                                     | required                                  |
| `layout`              | string  | `full`, `line`, or `history` for the history alone                                                                                                                                                                                                             | `full`                                    |
| `title`               | string  | The title. The status is then under it. Without one, the status is the title, and in the `history` layout it is "Charges". A space hides the title and the status, and the whole row when it has no icon and no buttons either. The line always has the status |                                           |
| `icon_mode`           | string  | `auto` is the icon of the status, or a history icon in the `history` layout. `custom` is `icon`, and no icon without one                                                                                                                                       | `custom` with an `icon`, otherwise `auto` |
| `icon`                | string  | An icon of your own, such as `mdi:ev-station`, with `icon_mode: custom`                                                                                                                                                                                        |                                           |
| `icon_color`          | boolean | Whether the icon takes the colour of the status. In the `history` layout it has none                                                                                                                                                                           | true                                      |
| `chart`               | string  | `prices` draws the plan over the prices, `timeline` on a timeline                                                                                                                                                                                              | `prices`                                  |
| `chart_rows`          | number  | The height of the chart over prices with its axis, in rows, from 1 to 4                                                                                                                                                                                        | `2`                                       |
| `car_entities`        | list    | Any entities, shown as the car's figures. Each is an entity id, or an `entity` with [options of its own](#car-figures)                                                                                                                                         |                                           |
| `show_power`          | boolean | The power button that turns the charging control on and off                                                                                                                                                                                                    | true                                      |
| `show_battery`        | boolean | A bar of the battery level with the target, when the level is known. Without it, the charge's progress is a thin bar under the plan                                                                                                                            | true                                      |
| `show_plan`           | boolean | The plan's energy and cost, and while charging those of the charge so far and expected                                                                                                                                                                         | true                                      |
| `show_chart`          | boolean | The chart or the timeline                                                                                                                                                                                                                                      | true                                      |
| `show_legend`         | boolean | The chart's legend. The timeline has none                                                                                                                                                                                                                      | true                                      |
| `show_modes`          | boolean | The charging modes                                                                                                                                                                                                                                             | true                                      |
| `show_settings`       | boolean | The line of the program or the mode, with its settings                                                                                                                                                                                                         | true                                      |
| `show_car`            | boolean | The car's figures                                                                                                                                                                                                                                              | true                                      |
| `show_session`        | boolean | The figures of the charge under way, or of the last one and the month                                                                                                                                                                                          | true                                      |
| `show_history`        | boolean | The button that opens the history in a popup                                                                                                                                                                                                                   | true                                      |
| `show_history_totals` | boolean | The history's energy, cost and average price, in the popup and in the `history` layout                                                                                                                                                                         | true                                      |
| `history_view`        | string  | How the history's days are shown, in both places. `chart` is bars by day, `list` a list whose days open to their charges, `none` neither. Without energy figures `chart` is a list                                                                             | `chart`                                   |
| `history_days`        | number  | The days in the history, up to 60                                                                                                                                                                                                                              | 14                                        |
| `list_rows`           | number  | The greatest height of the history's list in rows. A longer list scrolls. In the `history` layout it applies while the card follows its content, in the popup only when set                                                                                    | `4`                                       |
| `read_only`           | boolean | No buttons, for a dashboard nobody touches, such as a kiosk. [What it changes](#read-only)                                                                                                                                                                     | false                                     |
| `rows`                | number  | The card's height in rows, where there is no layout tab                                                                                                                                                                                                        |                                           |
| `height`              | number  | The card's height in pixels, where whole rows don't fit the view. `rows` wins over it                                                                                                                                                                          |                                           |

On automatic rows in a sections view, the card ends on whole rows, and the chart takes the room left over. The height goes
by the options and what the charger has, and stays the same whatever the charging does. Held to a number of rows, the card
scrolls the history's days, or draws the chart lower or higher. In a sections view it is always one section wide.

#### Read only

With `read_only: true` the header has no buttons, the modes only show which one is on, and in place of the program's
menu is a text of at most two lines on what it does now and next. The history's bars can't be pressed and its days don't
open to their charges, and on the whole card there is no history, as there is no button to open it with. The `line`
layout still opens the whole card, read only too, and a car's figure still opens its entity.

#### Car figures

| Name          | Type   | Description                                                                                                                                       | Default           |
| ------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| `entity`      | string | The entity                                                                                                                                        | required          |
| `name`        | string | The name to show it with                                                                                                                          | the entity's name |
| `chart_hours` | number | Draws a numeric entity's recorded states beside the figure over as many latest hours, up to 100. Pointing at it, or tapping it, shows past values | no chart          |

A chart is scaled to its own values, a percentage's to 0–100.

Pressing a figure opens its entity.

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

The card with the timeline, and the history as a card of its own:

```yaml
type: custom:ev-charge-card
charger: 01JEXAMPLECHARGER00000000
chart: timeline
show_history: false
car_entities:
  - entity: sensor.example_car_range
    name: Range
    chart_hours: 48
  - lock.example_car
```

```yaml
type: custom:ev-charge-card
charger: 01JEXAMPLECHARGER00000000
layout: history
history_days: 30
```

## Upgrading from 1.x

Version 1.x was called EV charge planner, and its domain was `ev_charge_planner`. Another integration in the Marketplace
has the same domain, so it is now `ev_charging_programs`. The Marketplace can't update an integration whose domain has
changed, so the old version has to be removed first. The settings, the programs and the past charges don't carry over.

1. Write down the settings and the programs you want to keep
2. In Settings, open Devices & services, choose EV charge planner and delete its chargers
3. Uninstall EV charge planner in the Marketplace and install it again
4. Restart Home Assistant
5. In Settings, open Devices & services, add an integration and choose EV charging programs
6. Refresh your browser, choose the charger again in the settings of each EV charging card and make the programs again

A charger given the same name as before gets the same entity IDs, unless you had changed them.

## Data

Everything is calculated in Home Assistant from your own entities. Nothing is sent anywhere. The last 60 days of
charges are kept in Home Assistant's storage.

## Translating

The integration's texts are in `custom_components/ev_charging_programs/translations/`, one JSON file per language,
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

| Path                                                    | What it contains                                           |
| ------------------------------------------------------- | ---------------------------------------------------------- |
| `custom_components/ev_charging_programs/planner.py`     | Choosing the quarters to charge in, free of Home Assistant |
| `custom_components/ev_charging_programs/programs.py`    | What a program does at each moment, free of Home Assistant |
| `custom_components/ev_charging_programs/controller.py`  | A charger's modes, programs, plan and storage              |
| `custom_components/ev_charging_programs/driver.py`      | Starting and stopping the charger, and checking it         |
| `custom_components/ev_charging_programs/learning.py`    | The learned power and the calculated battery level         |
| `custom_components/ev_charging_programs/prices.py`      | Reading a price sensor's coming prices                     |
| `custom_components/ev_charging_programs/sessions.py`    | The charges                                                |
| `custom_components/ev_charging_programs/websocket.py`   | A charger as the card reads it, and the programs' changes  |
| `custom_components/ev_charging_programs/config_flow.py` | The settings                                               |
| `custom_components/ev_charging_programs/card.py`        | Serving the card and its dashboard resource                |
| `custom_components/ev_charging_programs/www/`           | The built card, committed                                  |
| `frontend/`                                             | The card's source, TypeScript and lit                      |
| `tests/`                                                | Tests, run with pytest and made-up chargers and prices     |

The card is a project of its own in `frontend/`, and takes its version from the integration's `manifest.json`. Its
checks need Node 22.13 or newer.

```
cd frontend
npm install
npm run check
```

`npm run check` type-checks, lints, checks the formatting, runs the tests and builds the card into
`custom_components/ev_charging_programs/www/`. A pre-commit hook refuses a built card that the staged sources don't
build to. Switch it on once per clone with `git config core.hooksPath .githooks`.

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/ev_charge_planner.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/ev_charge_planner?style=for-the-badge
[releases]: https://github.com/jesmak/ev_charge_planner/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/ev_charge_planner/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Custom-orange.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=ev_charge_planner&category=integration
[license-shield]: https://img.shields.io/github/license/jesmak/ev_charge_planner.svg?style=for-the-badge
