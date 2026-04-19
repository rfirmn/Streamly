export const ChannelFilterSection = () => {
  const navItems = [
    { label: "Dashboard", active: true },
    { label: "Summary", active: false },
  ];

  return (
    <div className="flex w-[calc(100%_-_40px)] items-center justify-center gap-[561.5px] pl-[296.77px] pr-[296.78px] py-4 absolute left-5 bottom-[19px] bg-[#1e293bcc] rounded-[25px] border border-solid border-[#ffffff1a] backdrop-blur-[5px] backdrop-brightness-[100%] [-webkit-backdrop-filter:blur(5px)_brightness(100%)]">
      {navItems.map((item) => (
        <div
          key={item.label}
          className="inline-flex flex-col items-start relative self-stretch flex-[0_0_auto]"
        >
          <div
            className={`relative flex items-center w-fit mt-[-1.00px] text-xs tracking-[0] leading-[normal] ${
              item.active
                ? "[font-family:'Plus_Jakarta_Sans-Bold',Helvetica] font-bold text-teal-400"
                : "[font-family:'Plus_Jakarta_Sans-Regular',Helvetica] font-normal text-slate-400"
            }`}
          >
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
};
