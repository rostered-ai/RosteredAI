interface TabProps {
  selectedTab: number;
  setSelectedTab: (tabIndex: number) => void;
  children: React.ReactNode;
  tabs: string[];
}
