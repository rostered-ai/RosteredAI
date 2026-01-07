import AttachmentIcon from '@/assets/AttachmentIcon.svg';

type FileNameWithIconProps = {
  fileName: string | null;
};

export const FileNameWithIcon: React.FC<FileNameWithIconProps> = ({
  fileName,
}) => {
  return (
    <div className="uploaded-files flex flex-wrap gap-2 mt-2">
      <div className="flex items-center gap-1 animate-fade-in transition-all">
        <div className="flex items-center gap-1 bg-[#E6F7FD] border border-[#01ADEF] text-[#222] rounded-full px-3 py-1">
          <img src={AttachmentIcon} alt="attach" className="w-4 h-4" />
          <span className="text-sm truncate">{fileName}</span>
        </div>
      </div>
    </div>
  );
};
