import Init from './core/init'
import type * as types from './types'

const printTS = Init.init
const printJS = Init.legacyInit

// Types that callers reach as printTS.Configuration and printTS.PrintTypes
declare namespace printTS {
  type Configuration = types.Configuration
  type PrintTypes = types.PrintTypes
}

// Compatibility namespace for callers reaching printJS.Configuration and printJS.PrintTypes
declare namespace printJS {
  type Configuration = types.Configuration
  type PrintTypes = types.PrintTypes
}

if (typeof window !== 'undefined') {
  Object.assign(window, { printTS, printJS })
}

export { printJS, printTS }
export default printTS
