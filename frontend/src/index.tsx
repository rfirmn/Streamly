import { ChannelFilterSection } from "./ChannelFilterSection";
import { LiveInsightsSection } from "./LiveInsightsSection";

interface FrameProps {
  username: string;
}

export const Frame = ({ username }: FrameProps) => {
  return (
    <div className="flex w-[449px] h-[1200px] items-start justify-center p-4 relative bg-white rounded-[30px] overflow-hidden">
      <ChannelFilterSection />
      <LiveInsightsSection username={username} />
    </div>
  );
};
