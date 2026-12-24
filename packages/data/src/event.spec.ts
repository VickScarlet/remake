import { expect, test, describe } from 'bun:test'
import { parse, type ConditionNode } from '@remake/condition'
import ages from '../dist/age'
import events from '../dist/event'

describe('event', () => {
    test('event entry', () => {
        const entry = new Set<number>()
        for (const age of ages.values()) {
            for (const level of age.event) {
                for (const [event, weight] of level) {
                    if (weight > 0) entry.add(event)
                }
            }
        }
        for (const { branch } of events.values()) {
            if (!branch) continue
            for (const { event } of branch) {
                entry.add(event)
            }
        }
        const allEvents = new Set<number>(events.keys())
        const noEntrys = allEvents.difference(entry)
        expect([...noEntrys]).toEqual([])
    })

    test('self includes', () => {
        const selfIncludes = new Set<number>()

        const hasSelfEvent = (node: ConditionNode, id: number): boolean => {
            if (Array.isArray(node)) {
                return node.some((child) => hasSelfEvent(child, id))
            }

            // 匹配类似 EVT?[101,102] 或 EVT=101 的原子表达式
            const match = node.match(/^EVT(\?|!)(\[.*\])|^EVT(=|!=)(\d+)$/)
            if (!match) return false

            // 检查 EVT?[...] 中是否包含自身 id（排除 EVT![...]）
            if (match[1] === '?' && match[2]) {
                const list: unknown[] = JSON.parse(match[2])
                return list.includes(id)
            }

            // 检查 EVT=id（防止写成必须先触发自身才能触发自己）
            if (match[3] === '=' && match[4]) {
                return Number(match[4]) === id
            }

            return false
        }

        for (const [id, { include }] of events.entries()) {
            if (!include) continue
            const condition = parse(include)
            if (hasSelfEvent(condition, id)) {
                selfIncludes.add(id)
            }
        }

        expect([...selfIncludes]).toEqual([])
    })
})
