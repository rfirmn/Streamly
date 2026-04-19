import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";

interface Insight {
  id: number;
  username: string;
  batch_type: "5m" | "20m" | "45m";
  content: string;
  message_count: number;
  created_at: string;
}

interface InsightsData {
  "5m": Insight | null;
  "20m": Insight | null;
  "45m": Insight | null;
}

interface LiveInsightsSectionProps {
  username: string;
}

export const LiveInsightsSection = ({ username }: LiveInsightsSectionProps) => {
  const [data, setData] = useState<InsightsData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        const res = await fetch(`http://localhost:3000/api/insights?username=${username}`);
        const result = await res.json();
        if (result.status === "success") {
          setData(result.data);
          setError(null);
        } else {
          setError(result.message || "Failed to fetch insights");
        }
      } catch (err) {
        setError("Error connecting to server...");
      }
    };

    fetchInsights();
    const interval = setInterval(fetchInsights, 60000); // Poll every 60s
    return () => clearInterval(interval);
  }, [username]);

  const platformTabs = [
    { label: "TikTok", active: true, width: "w-[77.56px]" },
    { label: "Shopee", active: false, width: "w-[84.72px]" },
    { label: "IG", active: false },
    { label: "YT", active: false },
  ];

  const insightsPlatformData = [
    { product: "Moisturizer Brightening", count: "105 kali dtanyakan" },
    { product: "Facial Wash", count: "97 kali ditanyakan" },
  ];

  const audienceIntentCards = [
    { label: "INQUIRIES", value: "62%", valueColor: "text-teal-600" },
    { label: "SENTIMENT", value: "Positive", valueColor: "text-blue-500" },
  ];

  const phaseConfigs = [
    {
      key: "5m" as const,
      borderColor: "border-teal-100",
      dotBg: "bg-teal-500",
      phaseLabel: "PHASE: 05 MINS LIVE",
      phaseLabelColor: "text-teal-600",
      cardShadow: "shadow-[0px_1px_2px_#0000000d,0px_0px_0px_1px_#f0fdfa]",
      iconBg: "bg-teal-50",
      icon: "👋",
      title: "Insight 5 Menit",
      btnBg: "bg-teal-500",
      btnShadow: "shadow-[0px_2px_4px_-2px_#ccfbf1,0px_4px_6px_-1px_#ccfbf1]",
      btnLabel: "START POLL NOW",
    },
    {
      key: "20m" as const,
      borderColor: "border-orange-100",
      dotBg: "bg-orange-400",
      phaseLabel: "PHASE: 20 MINS LIVE",
      phaseLabelColor: "text-orange-400",
      cardShadow: "shadow-[0px_1px_2px_#0000000d,0px_0px_0px_1px_#fff7ed]",
      iconBg: "bg-orange-50",
      icon: "🔥",
      title: "Insight 20 Menit",
      btnBg: "bg-orange-400",
      btnShadow: "shadow-[0px_2px_4px_-2px_#ffedd5,0px_4px_6px_-1px_#ffedd5]",
      btnLabel: "ACTIVATE PROMO",
    },
    {
      key: "45m" as const,
      borderColor: "border-purple-100",
      dotBg: "bg-purple-500",
      phaseLabel: "PHASE: 45 MINS LIVE",
      phaseLabelColor: "text-purple-600",
      cardShadow: "shadow-[0px_1px_2px_#0000000d,0px_0px_0px_1px_#f3e8ff]",
      iconBg: "bg-purple-50",
      icon: "💎",
      title: "Insight 45 Menit",
      btnBg: "bg-purple-500",
      btnShadow: "shadow-[0px_2px_4px_-2px_#f3e8ff,0px_4px_6px_-1px_#f3e8ff]",
      btnLabel: "SHOW SPECIAL OFFER",
    }
  ];

  return (
    <div className="flex flex-col max-w-[400px] w-[400px] items-start gap-6 pt-0 pb-20 px-0 relative self-stretch overflow-y-auto no-scrollbar pb-32">
      <header className="flex flex-col items-start gap-4 relative self-stretch w-full flex-[0_0_auto] bg-transparent">
        <div className="flex items-start gap-2 relative self-stretch w-full flex-[0_0_auto] overflow-scroll no-scrollbar">
          {platformTabs.map((tab) =>
            tab.active ? (
              <div
                key={tab.label}
                className={`self-stretch ${tab.width} bg-slate-800 rounded-[20px] border-teal-400 relative border border-solid shrink-0`}
              >
                <div className="absolute top-[7px] left-[15px] h-3.5 flex items-center [font-family:'Plus_Jakarta_Sans-Regular',Helvetica] font-normal text-slate-50 text-xs tracking-[0] leading-[normal] whitespace-nowrap">
                  {tab.label}
                </div>
                <div className="absolute top-3 right-[9px] w-1.5 h-1.5 bg-teal-400 rounded-[3px] shadow-[0px_0px_8px_#2dd4bf]" />
              </div>
            ) : (
              <div
                key={tab.label}
                className="inline-flex flex-col items-start px-3.5 py-1.5 relative self-stretch flex-[0_0_auto] bg-slate-800 rounded-[20px] border border-solid border-[#ffffff1a] shrink-0"
              >
                <div className="relative flex items-center w-fit [font-family:'Plus_Jakarta_Sans-Regular',Helvetica] font-normal text-slate-400 text-xs tracking-[0] leading-[normal]">
                  {tab.label}
                </div>
              </div>
            ),
          )}
        </div>
        <div className="flex flex-col items-start gap-px relative self-stretch w-full flex-[0_0_auto]">
          <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-Regular',Helvetica] font-normal text-black text-base tracking-[0] leading-[normal]">
            LIVE • @{username}
          </div>
          <div className="pt-0 pb-px px-0 flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
            <div className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-Bold',Helvetica] font-bold text-[#131415] text-[32px] tracking-[0] leading-[normal]">
              12.4K
            </div>
          </div>
        </div>
      </header>

      {error ? (
        <div className="w-full bg-red-100 text-red-600 p-4 rounded-xl text-sm font-[Plus_Jakarta_Sans-Medium]">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-2 grid-rows-[146px_104px_100px] h-[374px] gap-3 shrink-0">
        {/* Hot Interest Alert Card */}
        <div className="row-[1_/_2] col-[1_/_3] h-[146px] items-center gap-4 p-4 rounded-[20px] border-solid border-t border-r border-b border-l-4 bg-[linear-gradient(159deg,rgba(30,41,59,1)_0%,rgba(17,26,46,1)_100%)] border-[none] relative w-full flex before:content-[''] before:absolute before:inset-0 before:p-1 before:rounded-[20px] before:[background:linear-gradient(to_bottom_right,rgba(45,212,191,1)_0%,rgba(255,255,255,0.05)_50%)_bottom_right_/_50%_50%_no-repeat,linear-gradient(to_bottom_left,rgba(45,212,191,1)_0%,rgba(255,255,255,0.05)_50%)_bottom_left_/_50%_50%_no-repeat,linear-gradient(to_top_left,rgba(45,212,191,1)_0%,rgba(255,255,255,0.05)_50%)_top_left_/_50%_50%_no-repeat,linear-gradient(to_top_right,rgba(45,212,191,1)_0%,rgba(255,255,255,0.05)_50%)] before:[-webkit-mask:linear-gradient(#fff_0_0)_content-box,linear-gradient(#fff_0_0)] before:[-webkit-mask-composite:xor] before:[mask-composite:exclude] before:z-[1] before:pointer-events-none">
          <div className="flex flex-col w-[34.7px] h-[50px] items-start pl-2.5 pr-0 pt-[15px] pb-[25px] relative bg-teal-400 rounded-[21.18px]">
            <div className="relative w-[30px] h-2.5 mr-[-5.30px] border-b-[3px] [border-bottom-style:solid] border-slate-900" />
          </div>
          <div className="inline-flex flex-col items-start relative flex-[0_0_auto] mt-[-5.00px] mb-[-5.00px]">
            <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-Bold',Helvetica] font-bold text-teal-400 text-[10px] tracking-[1.00px] leading-[normal]">
              NOW!!!
            </div>
            <div className="pt-0 pb-px px-0 flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
              <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-Bold',Helvetica] font-bold text-slate-50 text-[18.7px] tracking-[0] leading-[normal]">
                Hot Interest Alert! 🔥
              </div>
            </div>
            <div className="flex flex-col items-start pt-0 pb-[13px] px-0 relative self-stretch w-full flex-[0_0_auto]">
              <p className="relative w-fit mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-Regular',Helvetica] font-normal text-slate-50 text-base tracking-[0] leading-[normal]">
                Mosturizer&nbsp;&nbsp;laku banyak,&nbsp;&nbsp;jelaskan <br />
                detail ukurannya sekarang!
              </p>
            </div>
            <button className="all-[unset] box-border inline-flex px-4 py-2 bg-teal-400 rounded-xl items-center justify-center relative flex-[0_0_auto]">
              <div className="relative flex items-center justify-center w-fit mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-Bold',Helvetica] font-bold text-slate-900 text-[13.3px] text-center tracking-[0] leading-[normal]">
                Action Taken
              </div>
            </button>
          </div>
        </div>
        {/* Chat Intent Heatmap Card */}
        <div className="row-[2_/_3] col-[1_/_2] h-fit flex-col items-start gap-3 p-4 bg-slate-800 rounded-[20px] border border-solid border-[#ffffff0d] relative w-full flex">
          <div className="pt-0 pb-px px-0 flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
            <div className="relative flex items-center w-[191px] mt-[-1.00px] mr-[-31.00px] [font-family:'Plus_Jakarta_Sans-Bold',Helvetica] font-bold text-slate-50 text-base tracking-[0] leading-[normal]">
              Chat Intent&nbsp;&nbsp;Heatmap
            </div>
          </div>
          <div className="flex h-10 items-end justify-center gap-1 relative self-stretch w-full">
            <div className="relative flex-1 grow h-4 bg-blue-500 rounded opacity-30" />
            <div className="relative flex-1 grow h-7 bg-blue-500 rounded opacity-30" />
            <div className="relative flex-1 grow h-9 bg-teal-400 rounded" />
            <div className="relative flex-1 grow h-6 bg-blue-500 rounded opacity-30" />
          </div>
        </div>
        {/* Insights Platform Card */}
        <div className="row-[3_/_4] col-[1_/_3] h-fit flex-col items-start gap-2 p-4 bg-slate-800 rounded-[20px] border border-solid border-[#ffffff0d] relative w-full flex">
          <div className="pt-0 pb-px px-0 flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
            <div className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-Bold',Helvetica] font-bold text-slate-50 text-base tracking-[0] leading-[normal]">
              {" "}
              Insights Platform
            </div>
          </div>
          {insightsPlatformData.map((item) => (
            <div
              key={item.product}
              className="flex items-start justify-between pr-[5.68e-14px] pl-0 py-0 relative self-stretch w-full flex-[0_0_auto]"
            >
              <div className="inline-flex flex-col items-start relative self-stretch flex-[0_0_auto]">
                <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-Regular',Helvetica] font-normal text-slate-50 text-sm tracking-[0] leading-[normal]">
                  {item.product}
                </div>
              </div>
              <div className="inline-flex flex-col items-start relative self-stretch flex-[0_0_auto]">
                <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-Bold',Helvetica] font-bold text-teal-400 text-sm tracking-[0] leading-[normal]">
                  {item.count}
                </div>
              </div>
            </div>
          ))}
        </div>
        {/* Top Question Card */}
        <div className="row-[2_/_3] col-[2_/_3] h-fit flex-col items-start pt-4 pb-2.5 px-4 bg-slate-800 rounded-[20px] border border-solid border-[#ffffff0d] relative w-full flex">
          <div className="pt-0 pb-px px-0 flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
            <div className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-Bold',Helvetica] font-bold text-slate-50 text-base tracking-[0] leading-[normal]">
              Top Question
            </div>
          </div>
          <div className="flex flex-col w-[177px] items-start pt-0 pb-px px-0 relative flex-[0_0_auto] mr-[-16.00px]">
            <p className="relative self-stretch mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-Regular',Helvetica] font-normal text-slate-50 text-base tracking-[0] leading-[normal]">
              Berapa harganya?
              <br />
              Ditanyakan 12x dalam 1 menit terakhir
            </p>
          </div>
        </div>
      </div>
      
      {/* Audience Intent Map */}
      <div className="flex-col items-start gap-4 p-6 self-stretch flex-[0_0_auto] bg-gray-50 rounded-3xl border border-solid border-gray-100 shadow-[0px_1px_2px_#0000000d] relative w-full flex">
        <div className="flex items-end justify-between relative self-stretch w-full flex-[0_0_auto]">
          <div className="inline-flex flex-col items-start relative flex-[0_0_auto]">
            <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-Bold',Helvetica] font-bold text-gray-800 text-base tracking-[-0.40px] leading-6 whitespace-nowrap">
              Audience Intent Map (NLP)
            </div>
          </div>
          <div className="inline-flex flex-col items-start relative flex-[0_0_auto]">
            <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-Bold',Helvetica] font-bold text-teal-600 text-[10px] tracking-[0] leading-[15px] whitespace-nowrap">
              Updated Just Now
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 grid-rows-[75.50px] h-[75.5px] gap-4">
          {audienceIntentCards.map((card) => (
            <div
              key={card.label}
              className="w-full h-fit flex flex-col items-start gap-1 p-4 bg-white rounded-2xl border border-solid border-gray-100 shadow-[0px_1px_2px_#0000000d] relative"
            >
              <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                <div className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-ExtraBold',Helvetica] font-extrabold text-gray-400 text-[9px] tracking-[0.90px] leading-[13.5px]">
                  {card.label}
                </div>
              </div>
              <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                <div
                  className={`relative flex items-center self-stretch mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-ExtraBold',Helvetica] font-extrabold ${card.valueColor} text-2xl tracking-[0] leading-6`}
                >
                  {card.value}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dynamic API Phase Cards */}
      <div className="flex flex-col w-full gap-4 pb-20">
        {!data && !error && (
            <div className="w-full animate-pulse flex flex-col gap-4">
              <div className="h-32 bg-slate-100 rounded-2xl"></div>
              <div className="h-32 bg-slate-100 rounded-2xl"></div>
            </div>
        )}
        {phaseConfigs.map((phaseConfig) => {
          const insight = data?.[phaseConfig.key];
          if (!insight) return null;

          return (
            <div
              key={phaseConfig.key}
              className={`flex flex-col items-start gap-2 pl-6 pr-0 py-0 relative self-stretch w-full flex-[0_0_auto] border-l-2 [border-left-style:solid] ${phaseConfig.borderColor}`}
            >
              <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                <div
                  className={`relative flex items-center self-stretch mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-BoldItalic',Helvetica] font-bold italic ${phaseConfig.phaseLabelColor} text-[10px] tracking-[0] leading-[15px]`}
                >
                  {phaseConfig.phaseLabel}
                </div>
              </div>
              <div
                className={`absolute top-0 left-[-7px] w-4 h-4 ${phaseConfig.dotBg} rounded-full border-4 border-solid border-white shadow-[0px_1px_2px_#0000000d]`}
              />
              <div className="flex items-start gap-4 px-4 py-[15px] self-stretch w-full flex-[0_0_auto] bg-white rounded-2xl border-gray-100 relative border border-solid">
                <div
                  className={`absolute w-full h-full top-0 left-0 bg-[#ffffff01] rounded-2xl ${phaseConfig.cardShadow}`}
                />
                <div className="inline-flex items-start pt-px pb-[54.25px] px-0 relative self-stretch flex-[0_0_auto]">
                  <div
                    className={`inline-flex flex-col items-start p-3 relative flex-[0_0_auto] ${phaseConfig.iconBg} rounded-xl shadow-[inset_0px_2px_4px_#0000000d]`}
                  >
                    <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-Regular',Helvetica] font-normal text-black text-xl tracking-[0] leading-5 whitespace-nowrap">
                      {phaseConfig.icon}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-start gap-2 relative flex-1 grow w-full z-10">
                  <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                    <div className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-Bold',Helvetica] font-bold text-gray-800 text-sm tracking-[0] leading-5">
                      {phaseConfig.title} &bull; {insight.message_count}msgs
                    </div>
                  </div>
                  <div className="flex flex-col items-start pt-0 pb-2 px-0 relative self-stretch w-full flex-[0_0_auto]">
                    <div className="text-gray-600 text-xs w-full leading-relaxed font-[Plus_Jakarta_Sans-Medium] prose prose-sm max-w-none">
                      <ReactMarkdown>{insight.content}</ReactMarkdown>
                    </div>
                  </div>
                  <button
                    className={`all-[unset] box-border flex px-0 py-2 self-stretch w-full ${phaseConfig.btnBg} rounded-lg items-center justify-center relative flex-[0_0_auto] hover:opacity-90 transition-opacity`}
                  >
                    <div
                      className={`${phaseConfig.btnShadow} absolute w-full h-full top-0 left-0 bg-[#ffffff01] rounded-lg`}
                    />
                    <div className="relative flex items-center justify-center w-fit mt-[-1.00px] [font-family:'Plus_Jakarta_Sans-Bold',Helvetica] font-bold text-white text-[10px] text-center tracking-[1.00px] leading-[15px] whitespace-nowrap">
                      {phaseConfig.btnLabel}
                    </div>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
