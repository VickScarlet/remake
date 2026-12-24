import { expect, test, describe } from 'bun:test'
import ages from '../dist/age'

describe('age', () => {
    test('pool event weight', () => {
        const result = new Map<number, Set<number>>()
        for (const [age, { event }] of ages.entries()) {
            const events = new Set<number>()
            const errors = new Set<number>()
            for (const level of event) {
                for (const [event, weight] of level) {
                    if (weight < 1 || weight % 1 !== 0) errors.add(event)
                    events.add(event)
                }
                if (errors.size > 0) {
                    result.set(age, errors)
                }
            }
        }
        expect(result).toEqual(new Map())
    })

    test('pool event duplicate', () => {
        const duplicates = new Map<number, Set<number>>()
        for (const [age, { event }] of ages.entries()) {
            const events = new Set<number>()
            const errors = new Set<number>()
            for (const level of event) {
                for (const [event] of level) {
                    if (events.has(event)) errors.add(event)
                    events.add(event)
                }
                if (errors.size > 0) {
                    duplicates.set(age, errors)
                }
            }
        }
        expect(duplicates).toEqual(new Map())
    })
})
