import {
  CheckSquareIcon,
  ChevronDownIcon,
  Edit2Icon,
  PlusIcon,
  SettingsIcon,
  ZapIcon,
} from "lucide-react";
import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const scribbleCards = [
  {
    id: 1,
    title: "Meeting Notes",
    hasAISuggested: true,
    content: "AI summary: We agreed to launch onboarding by next week…",
    hasAddTask: true,
  },
  {
    id: 2,
    title: "Weekend Prep",
    hasAISuggested: false,
    content:
      "Don't forget to buy snacks. Invite Anna to the game. Need to clean the car before...",
    hasAddTask: false,
  },
  {
    id: 3,
    title: "App Taglines Brainstorm",
    hasAISuggested: false,
    content:
      "Scribbly helps you write without overthinking. Quick, smart, and fun…",
    hasAddTask: false,
  },
];

const bottomNavItems = [
  { icon: Edit2Icon, alt: "Edit" },
  { icon: CheckSquareIcon, alt: "Check square" },
  { icon: ZapIcon, alt: "Zap" },
  { icon: SettingsIcon, alt: "Settings" },
];

export const Scribbles = (): JSX.Element => {
  return (
    <div className="w-[390px] h-[843px] flex justify-center bg-white rounded-[20px] overflow-hidden relative">
      <main className="flex flex-col items-start gap-4 px-4 py-0 w-[390px] mt-[222px] relative z-[1]">
        <div className="flex flex-col items-start gap-4 w-full">
          <Separator className="w-[346px] h-px" />

          <button className="flex items-center justify-between w-full h-auto">
            <div className="flex gap-2 items-center">
              <Edit2Icon className="w-6 h-6" />
              <span className="font-button-CTA font-[number:var(--button-CTA-font-weight)] text-lightmodetext-primary-heading text-[length:var(--button-CTA-font-size)] tracking-[var(--button-CTA-letter-spacing)] leading-[var(--button-CTA-line-height)] [font-style:var(--button-CTA-font-style)]">
                Scribbles
              </span>
            </div>
            <ChevronDownIcon className="w-6 h-6" />
          </button>
        </div>

        {scribbleCards.map((card) => (
          <Card
            key={card.id}
            className="w-full bg-lightmodesurface-card rounded-xl overflow-hidden border-0"
          >
            <CardContent className="flex flex-col gap-2.5 p-2.5">
              <div className="flex items-center justify-center w-full">
                <h3 className="flex-1 font-button-CTA font-[number:var(--button-CTA-font-weight)] text-black text-[length:var(--button-CTA-font-size)] tracking-[var(--button-CTA-letter-spacing)] leading-[var(--button-CTA-line-height)] [font-style:var(--button-CTA-font-style)]">
                  {card.title}
                </h3>
                {card.hasAISuggested && (
                  <Badge className="inline-flex gap-2 px-2 py-1 bg-white rounded-xl items-center h-auto border-0">
                    <img
                      className="w-[14.4px] h-4"
                      alt="Vector"
                      src="/figmaAssets/vector.svg"
                    />
                    <span className="font-tab-bar-nav-item font-[number:var(--tab-bar-nav-item-font-weight)] text-lightmodeaccent-blue text-[length:var(--tab-bar-nav-item-font-size)] tracking-[var(--tab-bar-nav-item-letter-spacing)] leading-[var(--tab-bar-nav-item-line-height)] [font-style:var(--tab-bar-nav-item-font-style)]">
                      AI Suggested
                    </span>
                  </Badge>
                )}
              </div>

              <Separator className="w-full h-px" />

              <div className="flex flex-col items-end gap-4 w-full">
                <p className="w-full font-body-small font-[number:var(--body-small-font-weight)] text-lightmodetext-secondary-body text-[length:var(--body-small-font-size)] tracking-[var(--body-small-letter-spacing)] leading-[var(--body-small-line-height)] [font-style:var(--body-small-font-style)]">
                  {card.content}
                </p>
                {card.hasAddTask && (
                  <div className="flex items-center justify-end gap-2.5 w-full">
                    <button className="font-tab-bar-nav-item font-[number:var(--tab-bar-nav-item-font-weight)] text-[#4285f4cc] text-[length:var(--tab-bar-nav-item-font-size)] tracking-[var(--tab-bar-nav-item-letter-spacing)] leading-[var(--tab-bar-nav-item-line-height)] [font-style:var(--tab-bar-nav-item-font-style)] underline h-auto">
                      Add Task
                    </button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </main>

      <header className="flex flex-col w-[390px] items-center gap-6 fixed top-0 left-0 bg-white z-[2]">
        <div className="flex flex-col items-start gap-12 w-full">
          <div className="flex flex-col items-start w-full">
            <div className="relative w-[393px] h-11 mr-[-3.00px]">
              <img
                className="absolute -top-0.5 left-[calc(50.00%_-_82px)] w-[164px] h-8"
                alt="Notch"
                src="/figmaAssets/notch.png"
              />

              <div className="absolute top-3.5 left-7 w-[54px] h-[21px] flex justify-center">
                <div className="w-[54px] h-[21px] flex rounded-3xl">
                  <div className="mt-px w-[54px] h-5 font-default-bold-body font-[number:var(--default-bold-body-font-weight)] text-[#010101] text-[length:var(--default-bold-body-font-size)] text-center tracking-[var(--default-bold-body-letter-spacing)] leading-[var(--default-bold-body-line-height)] whitespace-nowrap [font-style:var(--default-bold-body-font-style)]">
                    9:41
                  </div>
                </div>
              </div>

              <img
                className="absolute top-[19px] left-[289px] w-[77px] h-[13px]"
                alt="Right side"
                src="/figmaAssets/right-side.png"
              />
            </div>

            <img
              className="w-full"
              alt="Nav top"
              src="/figmaAssets/nav-top.svg"
            />
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 px-4 py-0 w-full justify-center">
          <div className="inline-flex items-center gap-2.5 justify-center">
            <h1 className="font-section-title font-[number:var(--section-title-font-weight)] text-lightmodetext-primary-heading text-[length:var(--section-title-font-size)] text-center tracking-[var(--section-title-letter-spacing)] leading-[var(--section-title-line-height)] whitespace-nowrap [font-style:var(--section-title-font-style)]">
              Scribbles
            </h1>
          </div>

          <div className="inline-flex items-center gap-2.5 justify-center">
            <p className="font-body-large font-[number:var(--body-large-font-weight)] text-lightmodetext-secondary-body text-[length:var(--body-large-font-size)] text-center tracking-[var(--body-large-letter-spacing)] leading-[var(--body-large-line-height)] whitespace-nowrap [font-style:var(--body-large-font-style)]">
              All your scribbles await here...
            </p>
          </div>
        </div>

        <Separator className="w-[346px] h-px mb-[-1.00px]" />
      </header>

      <div className="fixed top-[574px] left-0 w-[389px] h-[187px] z-[3] bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(255,255,255,1)_100%)]" />

      <footer className="flex flex-col w-[390px] items-center fixed top-[761px] left-0 bg-white z-[4]">
        <nav className="flex h-12 items-start justify-center gap-16 px-4 py-2.5 bg-white w-full">
          {bottomNavItems.map((item, index) => (
            <Button
              key={index}
              variant="ghost"
              size="icon"
              className="w-6 h-6 p-0 hover:bg-transparent"
              aria-label={item.alt}
            >
              <item.icon className="w-6 h-6" />
            </Button>
          ))}
        </nav>

        <div className="relative w-[389px] h-[34px] bg-white">
          <div className="absolute left-[calc(50.00%_-_66px)] bottom-2 w-[134px] h-[5px] bg-label-colorlightprimary rounded-[100px]" />
        </div>
      </footer>

      <Button
        size="icon"
        className="fixed top-[670px] left-[322px] w-[52px] h-[52px] z-[5] rounded-full bg-[#4285f4] hover:bg-[#4285f4]/90 border-0"
        aria-label="Add new scribble"
      >
        <PlusIcon className="w-6 h-6 text-white" />
      </Button>
    </div>
  );
};
