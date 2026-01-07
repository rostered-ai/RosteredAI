import ContractTemplateImage from '@/assets/contract/Group.svg';
import DocumentImage from '@/assets/contract/Group (1).svg';
import FormImage from '@/assets/contract/Group (2).svg';
import AwardsImage from '@/assets/contract/Group 47.svg';
import RightArrowIcon from '@/assets/contract/right-arrow.svg';
import { useNavigate } from 'react-router-dom';
import { HrCreateCard, HrCreateOptionsProps } from './types';
import { usePermissionContext } from '@/context/permission-context';

const HrCreateOptions = ({ menuState }: HrCreateOptionsProps) => {
  const { hasPermission } = usePermissionContext();
  const contractAndDocumentsPermission = {
    isView: hasPermission('Contracts & Documents', 'view'),
    isManage: hasPermission('Contracts & Documents', 'manage'),
    isDelete: hasPermission('Contracts & Documents', 'delete'),
  };
  const navigate = useNavigate();
  const cardData: HrCreateCard[] = [
    {
      id: 1,
      title: 'Setup Employment Contract Template',
      description:
        'Simplify your workflow and make it easy-to-use & signature for.',
      illustration: ContractTemplateImage,
      primaryAction: contractAndDocumentsPermission.isView
        ? {
            label: 'View Contract Templates',
            color: '#ECFFF7',
            textColor: '#16C47F',
            action: () => navigate('/app/contract-template-list'),
          }
        : undefined,
      secondaryAction: contractAndDocumentsPermission.isManage
        ? {
            label: 'Create A Template',
            color: '#E6F7FD',
            textColor: '#01ADEF',
          }
        : undefined,
      backgroundColor: '#ffffff',
      onClick: menuState.openMenu,
      needPermission: true,
    },
    {
      id: 2,
      title: 'Set up your documents',
      description:
        'Easily create document types to request from your staff members.',
      illustration: DocumentImage,
      primaryAction: contractAndDocumentsPermission.isView
        ? {
            label: 'View Documents',
            color: '#ECFFF7',
            textColor: '#16C47F',
            action: () => navigate('/app/document-list'),
          }
        : undefined,
      secondaryAction: contractAndDocumentsPermission.isManage
        ? {
            label: 'Create A Template',
            color: '#E6F7FD',
            textColor: '#01ADEF',
          }
        : undefined,
      backgroundColor: '#ffffff',
      onClick: () => menuState.setDocumentType('documentPanel'),
      needPermission: true,
    },
    {
      id: 3,
      title: 'Set up forms',
      description:
        'Easily create form types to request from your staff members.',
      illustration: FormImage,
      primaryAction: {
        label: 'Create A Template',
        color: '#E6F7FD',
        textColor: '#01ADEF',
        action: () => navigate('/app/contract-template-list'),
      },
      backgroundColor: '#ffffff',
      onClick: () => menuState.setDocumentType('formPanel'),
    },
    {
      id: 4,
      title: 'Awards',
      description: 'Manage compliance risk with Rostered.ai',
      illustration: AwardsImage,
      primaryAction: {
        label: 'Awards Management',
        color: '#E6F7FD',
        textColor: '#01ADEF',
      },
      backgroundColor: '#ffffff',
    },
  ];

  const filteredCards = cardData.filter((card) => {
    if (!card.needPermission) return true; // cards 3 & 4 always show

    // cards 1 & 2 → show only if view or manage is true
    return (
      contractAndDocumentsPermission.isView ||
      contractAndDocumentsPermission.isManage
    );
  });

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3 3xl:flex 3xl:flex-wrap gap-4 p-4 md:p-7">
        {filteredCards.map((card) => (
          <div
            key={card.id}
            className="bg-white p-2 3xl:p-4 rounded-xl w-full 3xl:h-[462px] 3xl:w-[504px] shadow-sm border border-[#F6F6F6] overflow-hidden flex flex-col"
          >
            {/* Image Container - Fixed Height */}
            <div className="bg-[#F6F6F6] rounded-xl w-full h-[280px]  3xl:w-[464px] 3xl:h-[284px] flex items-center justify-center p-4 flex-shrink-0">
              <img src={card.illustration} alt={card.title} className="" />
            </div>

            {/* Content Container - Flexible Height with proper spacing */}
            <div className="pt-4 pb-4 px-1 flex flex-col flex-grow">
              {/* Title - Fixed positioning */}
              <div className="lg:h-16 3xl:h-fit ">
                <h3 className="text-2xl font-semibold mb-2 flex-shrink-0">
                  {card.title}
                </h3>
              </div>
              {/* Description - Flexible height */}
              <p className="text-sm mb-3 leading-relaxed flex-grow">
                {card.description}
              </p>

              {/* Buttons Container - Always at bottom */}
              <div className="mt-auto">
                {card.secondaryAction ? (
                  <div className="flex w-full flex-col md:flex-row lg:flex-col 3xl:flex-row items-center justify-between gap-2">
                    <button
                      onClick={card?.primaryAction?.action}
                      className="btn btn-light-green whitespace-nowrap md:!w-full"
                    >
                      {card?.primaryAction?.label}
                    </button>
                    <button
                      onClick={card.onClick}
                      className="btn btn-light md:!w-full"
                    >
                      {card.secondaryAction.label}{' '}
                      <img
                        className="size-4 ml-2"
                        src={RightArrowIcon}
                        alt=""
                      />
                    </button>
                  </div>
                ) : (
                  <div>
                    <button className="btn btn-light" onClick={card.onClick}>
                      {card?.primaryAction?.label}{' '}
                      <img
                        className="size-4 ml-2"
                        src={RightArrowIcon}
                        alt=""
                      />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default HrCreateOptions;
