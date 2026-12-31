import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const model = vi.hoisted(() => ({ findById: vi.fn(), exists: vi.fn(), updateOne: vi.fn(), findByIdAndUpdate: vi.fn() }))
vi.mock('@/lib/db', () => ({ default: vi.fn() }))
vi.mock('@/models/Counter', () => ({ default: model }))

import { addVisitor, readVisitors } from '@/lib/visitors'

const lean = (value: unknown) => ({ lean: () => Promise.resolve(value) })
const oldCounter = (body: unknown, status = 200) =>
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })))

describe('visitors', () => {
    beforeEach(() => vi.resetAllMocks())
    afterEach(() => vi.unstubAllGlobals())

    it('starts from the old total the first time', async () => {
        oldCounter({ value: 250 })
        model.exists.mockResolvedValue(null)
        model.findByIdAndUpdate.mockReturnValue(lean({ count: 251 }))
        expect(await addVisitor()).toBe(251)
        expect(model.updateOne).toHaveBeenCalledWith({ _id: 'visitors' }, { $setOnInsert: { count: 250 } }, { upsert: true })
    })

    it('does not start from zero when the old counter is unreachable', async () => {
        oldCounter({}, 500)
        model.exists.mockResolvedValue(null)
        await expect(addVisitor()).rejects.toThrow()
        expect(model.updateOne).not.toHaveBeenCalled()
    })

    it('leaves the old counter alone once seeded', async () => {
        oldCounter({ value: 250 })
        model.exists.mockResolvedValue({ _id: 'visitors' })
        model.findByIdAndUpdate.mockReturnValue(lean({ count: 300 }))
        expect(await addVisitor()).toBe(300)
        expect(fetch).not.toHaveBeenCalled()
    })

    it('reads without writing', async () => {
        oldCounter({ value: 250 })
        model.findById.mockReturnValue(lean(null))
        expect(await readVisitors()).toBe(250)
        expect(model.updateOne).not.toHaveBeenCalled()
    })
})
