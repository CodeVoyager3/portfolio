import dbConnect from '@/lib/db';
import CounterModel from '@/models/Counter';

const ID = 'visitors';
const LEGACY_COUNT = 'https://abacus.jasoncameron.dev/get/amritesh-portfolio/visitors';

/** The total from the public counter used before, so the number carries on. */
async function legacyCount(): Promise<number> {
    const res = await fetch(LEGACY_COUNT, { cache: 'no-store', signal: AbortSignal.timeout(4000) });
    if (res.status === 404) return 0;
    if (!res.ok) throw new Error(`Old visitor counter answered ${res.status}`);
    const value = (await res.json())?.value;
    if (typeof value !== 'number') throw new Error('Old visitor counter sent no number');
    return value;
}

/** Reading never writes, so previews and local runs can show the real total. */
export async function readVisitors(): Promise<number> {
    await dbConnect();
    const doc = await CounterModel.findById(ID).lean<{ count: number }>();
    return doc ? doc.count : legacyCount();
}

export async function addVisitor(): Promise<number> {
    await dbConnect();
    if (!(await CounterModel.exists({ _id: ID }))) {
        const start = await legacyCount();
        // $setOnInsert: two first visitors at once still seed the counter only once.
        await CounterModel.updateOne({ _id: ID }, { $setOnInsert: { count: start } }, { upsert: true });
    }
    const doc = await CounterModel.findByIdAndUpdate(ID, { $inc: { count: 1 } }, { new: true }).lean<{ count: number }>();
    if (!doc) throw new Error('Visitor counter is missing');
    return doc.count;
}
