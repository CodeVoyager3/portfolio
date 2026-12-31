import Image from "next/image"
import { Pitch } from "@/components/pitch"
import { Section } from "@/components/section"

export function FootballSection() {
    return (
        <Section id="football" title="Football">
            <div className="flex items-end justify-between gap-6 border-b border-line px-5 pt-5 md:px-7 md:pt-8">
                <p className="max-w-[34rem] self-start pb-7 text-[1.0625rem] leading-[1.6] md:pb-8">
                    Away from the keyboard I play football and follow the Champions League closely. My favourite player is
                    Kylian Mbappé.
                </p>
                <Image
                    src="/stickers/beyond-coding.png"
                    alt="Cartoon bear kicking a football"
                    width={112}
                    height={112}
                    className="-mb-px size-24 shrink-0 origin-bottom transition-transform duration-300 hover:-rotate-6 md:size-28"
                />
            </div>
            <Pitch />
        </Section>
    )
}
