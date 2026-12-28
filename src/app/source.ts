// Порядок исполнения классического скрипта 0.15.8. Не сортировать.
import shell from './shell.html?raw'
import styles from '../ui/game.css?raw'
import rendering_sprites from '../rendering/sprites.js?raw'
import app_bindings from '../app/bindings.js?raw'
import content_dimensions from '../content/dimensions.js?raw'
import app_session from '../app/session.js?raw'
import location_walls from '../location/walls.js?raw'
import enterprise_inventory from '../enterprise/inventory.js?raw'
import enterprise_displays from '../enterprise/displays.js?raw'
import ui_displays from '../ui/displays.js?raw'
import enterprise_customers from '../enterprise/customers.js?raw'
import ui_customers from '../ui/customers.js?raw'
import enterprise_sales from '../enterprise/sales.js?raw'
import world_market from '../world/market.js?raw'
import ui_shop from '../ui/shop.js?raw'
import world_sites from '../world/sites.js?raw'
import enterprise_finance from '../enterprise/finance.js?raw'
import ui_finance from '../ui/finance.js?raw'
import enterprise_orders from '../enterprise/orders.js?raw'
import enterprise_branches from '../enterprise/branches.js?raw'
import core_simulation from '../core/simulation.js?raw'
import storage_saves from '../storage/saves.js?raw'
import location_navigation from '../location/navigation.js?raw'
import enterprise_processes from '../enterprise/processes.js?raw'
import app_resume from '../app/resume.js?raw'
import ui_panels from '../ui/panels.js?raw'
import content_catalog from '../content/catalog.js?raw'
import ui_construction from '../ui/construction.js?raw'
import enterprise_management from '../enterprise/management.js?raw'
import ui_inspection from '../ui/inspection.js?raw'
import ui_selection from '../ui/selection.js?raw'
import ui_input from '../ui/input.js?raw'
import location_placement from '../location/placement.js?raw'
import rendering_world from '../rendering/world.js?raw'
import app_frame from '../app/frame.js?raw'

export const game = [
  rendering_sprites,
  app_bindings,
  content_dimensions,
  app_session,
  location_walls,
  enterprise_inventory,
  enterprise_displays,
  ui_displays,
  enterprise_customers,
  ui_customers,
  enterprise_sales,
  world_market,
  ui_shop,
  world_sites,
  enterprise_finance,
  ui_finance,
  enterprise_orders,
  enterprise_branches,
  core_simulation,
  storage_saves,
  location_navigation,
  enterprise_processes,
  app_resume,
  ui_panels,
  content_catalog,
  ui_construction,
  enterprise_management,
  ui_inspection,
  ui_selection,
  ui_input,
  location_placement,
  rendering_world,
  app_frame
].join('')

export function assemble(script = game, css = styles): string {
  if (/<\/script\b/i.test(script) || /<\/style\b/i.test(css)) {
    throw new Error('Встроенный ресурс содержит закрывающий тег')
  }
  return shell.replace(/{{(game|styles)}}/g, (_, key) => key === 'game' ? script : css)
}
