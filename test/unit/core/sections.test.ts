import { beforeEach, describe, expect, it } from 'bun:test'
import { addFooter, addHeader, isRawHTML, toArray } from '../../../src/core/sections'
import { createParams } from '../helpers'

describe('toArray()', () => {
  it('wraps a single value and returns arrays as is', () => {
    expect(toArray('a')).toEqual(['a'])
    expect(toArray(['a', 'b'])).toEqual(['a', 'b'])
  })
})

describe('isRawHTML()', () => {
  it('string `My Header` return `false`', () => {
    expect(isRawHTML('My Header')).toBe(false)
  })

  it('`<h1>My HTML Header</h1>` return `true`', () => {
    expect(isRawHTML('<h1>My HTML Header</h1>')).toBe(true)
  })

  it('`<h1>HTML syntax error` return `false`', () => {
    expect(isRawHTML('<h1>HTML syntax error')).toBe(false)
  })
})

describe('addHeader() and addFooter()', () => {
  let element: HTMLElement

  beforeEach(() => {
    element = document.createElement('div')
    element.innerHTML = '<p>Body</p>'
  })

  it('wrap text in a styled heading', () => {
    addHeader(element, createParams({ header: 'a < b', headerStyle: 'color: red;' }))
    addFooter(element, createParams({ footer: 'End', footerStyle: 'color: blue;' }))
    expect(element.innerHTML).toBe(
      '<div><h1 style="color: red;">a &lt; b</h1></div><p>Body</p><div><h1 style="color: blue;">End</h1></div>'
    )
  })

  it('insert html as is', () => {
    addHeader(element, createParams({ header: '<h2>Top</h2>' }))
    addFooter(element, createParams({ footer: '<h3>End</h3>' }))
    expect(element.innerHTML).toBe('<div><h2>Top</h2></div><p>Body</p><div><h3>End</h3></div>')
  })
})
