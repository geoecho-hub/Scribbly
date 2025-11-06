import { useState } from "react";
import {
  CheckSquareIcon,
  ChevronDownIcon,
  Edit2Icon,
  PlusIcon,
  SettingsIcon,
  ZapIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScribbleCard } from "@/components/ScribbleCard";
import { ScribbleDialog } from "@/components/ScribbleDialog";
import { useScribbles } from "@/lib/api";
import { Toaster } from "@/components/ui/toaster";

const bottomNavItems = [
  { icon: Edit2Icon, alt: "Edit" },
  { icon: CheckSquareIcon, alt: "Check square" },
  { icon: ZapIcon, alt: "Zap" },
  { icon: SettingsIcon, alt: "Settings" },
];

export const Scribbles = (): JSX.Element => {
  const [showNewScribbleDialog, setShowNewScribbleDialog] = useState(false);
  const { data: scribbles = [], isLoading } = useScribbles();

  return (
    <div className="w-[390px] h-[843px] flex justify-center bg-white rounded-[20px] overflow-hidden relative">
      <main className="flex flex-col items-start gap-4 px-4 py-0 w-[390px] mt-[222px] relative z-[1] overflow-y-auto max-h-[540px]">
        <div className="flex flex-col items-start gap-4 w-full">
          <Separator className="w-[346px] h-px" />

          <button className="flex items-center justify-between w-full h-auto">
            <div className="flex gap-2 items-center">
              <Edit2Icon className="w-6 h-6" />
              <span className="font-medium text-[#111111] text-base leading-6">
                Scribbles
              </span>
            </div>
            <ChevronDownIcon className="w-6 h-6" />
          </button>
        </div>

        {isLoading ? (
          <div className="w-full text-center py-8 text-gray-500">
            Loading scribbles...
          </div>
        ) : scribbles.length === 0 ? (
          <div className="w-full text-center py-8 text-gray-500">
            No scribbles yet. Click the + button to create your first one!
          </div>
        ) : (
          scribbles.map((scribble) => (
            <ScribbleCard key={scribble.id} scribble={scribble} />
          ))
        )}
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
                  <div className="mt-px w-[54px] h-5 font-semibold text-[#010101] text-[17px] text-center tracking-[-0.408px] leading-[22px] whitespace-nowrap">
                    {new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false })}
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
            <h1 className="font-semibold text-[#111111] text-2xl text-center leading-8 whitespace-nowrap">
              Scribbles
            </h1>
          </div>

          <div className="inline-flex items-center gap-2.5 justify-center">
            <p className="font-normal text-[#4b4b4b] text-base text-center leading-6 whitespace-nowrap">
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
          <div className="absolute left-[calc(50.00%_-_66px)] bottom-2 w-[134px] h-[5px] bg-black rounded-[100px]" />
        </div>
      </footer>

      <Button
        size="icon"
        onClick={() => setShowNewScribbleDialog(true)}
        className="fixed top-[670px] left-[322px] w-[52px] h-[52px] z-[5] rounded-full bg-[#4285f4] hover:bg-[#4285f4]/90 border-0"
        aria-label="Add new scribble"
      >
        <PlusIcon className="w-6 h-6 text-white" />
      </Button>

      <ScribbleDialog
        open={showNewScribbleDialog}
        onOpenChange={setShowNewScribbleDialog}
      />

      <Toaster />
    </div>
  );
};
