import TableTitle from "@/components/ui/table-title/table-title"
import FairWorkCommision from "./fair-work/fairWorkCommision"
import { useRef, useState } from "react"
import AwardList from "./award-list/awardList";
import { Box, Button } from "@mui/material";
import whiteSyncIcon from '@/assets/whiteSyncIcon.svg';

interface Tab {
    id: string;
    label: string;
    heading: string;
    content: any;
}

export const ManageAwards = () => {
    const tabsListRef = useRef<HTMLDivElement>(null);

    const tabs: Tab[] = [
        {
            id: 'awardList',
            label: 'Award List',
            heading: 'Award List',
            content: <AwardList />,
        },
        {
            id: 'fairWorkCommision',
            label: 'Fair Work Commision',
            heading: 'Fair Work Commision',
            content: <FairWorkCommision />,
        },
    ];

    const [selectedTab, setSelectedTab] = useState<number>(0);

    const scrollToShowPreviousTabs = (tabIndex: number) => {
        if (tabsListRef.current && window.innerWidth <= 768) {
            // Only on mobile
            const tabButtons = tabsListRef.current.children;
            const targetTab = tabButtons[tabIndex] as HTMLElement;

            if (targetTab) {
                if (tabIndex > 0) {
                    const scrollLeft = Math.max(0, targetTab.offsetLeft - 50);
                    tabsListRef.current.scrollTo({
                        left: scrollLeft,
                        behavior: 'smooth',
                    });
                } else {
                    tabsListRef.current.scrollTo({
                        left: 0,
                        behavior: 'smooth',
                    });
                }
            }
        }
    };

    const navigateToTab = (tabIndex: number) => {
        if (tabs && tabIndex >= 0 && tabIndex < tabs.length) {
            setSelectedTab(tabIndex);
            scrollToShowPreviousTabs(tabIndex);
        }
    };
    return (
        <>
            <TableTitle
                title='Awards Master Library'
                showMainButton={false}
                buttonText=''
                handleAdd={() => { }}

            />
            <Box sx={{ padding: '30px' }}>
                <div className="inner-tabs-btn-group">
                    <div className="inner-tabs-list-container">
                        <div
                            ref={tabsListRef}
                            className="inner-tabs-list scrollbar-hide w-full"
                        >
                            {tabs.map((tab, index) => (
                                <button
                                    key={tab.id}
                                    className={`inner-tab-btn pl-0 ${selectedTab === index ? 'active' : ''}`}
                                    onClick={() => navigateToTab(index)}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                    </div>
                    {tabs[selectedTab]?.id === 'awardList' && <Button
                        startIcon={
                            <img
                                src={whiteSyncIcon}
                                alt="sync"
                                style={{ width: 16, height: 16 }}
                            />
                        }
                        sx={{
                            backgroundColor: '#16C47F',
                            color: '#fff',
                            textTransform: 'none',
                            fontWeight: 500,
                            fontFamily: "DM Sans",
                            fontSize: '14px',
                            borderRadius: '10px',
                            px: 2.5,
                            py: 1,
                            boxShadow: 'none',
                            '&:hover': {
                                backgroundColor: '#13b26f',
                                boxShadow: 'none',
                            },
                        }}
                    >
                        Sync Now
                    </Button>}
                </div>

                <div className="text-xl font-semibold pb-[6px] pt-5 relative z-0">

                    <div>{tabs[selectedTab]?.content}</div>
                </div>
            </Box>
        </>
    )
}

