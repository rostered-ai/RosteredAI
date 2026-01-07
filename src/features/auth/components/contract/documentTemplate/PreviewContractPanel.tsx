import { Box, Card, CardContent, CircularProgress } from '@mui/material';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { PreviewContractPanelProps } from './types/PreviewContractPanelProps';
import { getDocusealToken } from '../api/get-docuseal-token';
import { getDocusealTemplate } from '../api/get-docuseal-template';
import { useEffect, useRef, useState } from 'react';
import DocusealBuilderLayout from '@/components/docuseal/DocusealBuilderLayout';
import classes from '@/features/auth/components/tenant-components/TenantRegistrationMain.module.css';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const PreviewContractPanel = ({
  menuState,
  previewTitle,
  htmlContent = '',
  pdfTemplateId = null,
}: PreviewContractPanelProps) => {
  const previewRef = useRef(null);

  const [token, setToken] = useState<string>('');
  const [isDownload, setIsDownload] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleCloseDrawer = () => {
    menuState.closeDocumentPanel('previewContractPanel');
  };

  useEffect(() => {
    const fetchToken = async () => {
      setIsLoading(true);
      try {
        const res: any = await getDocusealToken(pdfTemplateId);

        if (res?.token) {
          setToken(res.token);
          setIsLoading(false);
        }
      } catch (err) {
        setIsLoading(false);
        console.error('Error fetching token:', err);
      }
    };

    if (pdfTemplateId) fetchToken();
  }, [pdfTemplateId]);

  const renderContent = () => {
    if (pdfTemplateId) {
      if (isLoading) {
        return <CircularProgress className={classes.circularProgress} />;
      }
      return (
        <Box>
          <DocusealBuilderLayout
            token={token}
            previewMode={true}
            hideSideBar={true}
          />
        </Box>
      );
    }

    // fallback to HTML preview
    return (
      <Box
        sx={{
          // === Base text styles ===
          fontFamily: (theme) => theme.typography.fontFamily,
          color: (theme) => theme.palette.text.primary,
          lineHeight: 1.6,

          // === Paragraphs ===
          '& p': {
            fontSize: '0.95rem',
            marginBottom: '0',
          },

          // === Headings ===
          '& h1': {
            fontSize: '2rem',
            fontWeight: 700,
            marginTop: '1.2rem',
            marginBottom: '0.6rem',
          },
          '& h2': {
            fontSize: '1.6rem',
            fontWeight: 600,
            marginTop: '1rem',
            marginBottom: '0.5rem',
          },
          '& h3': {
            fontSize: '1.4rem',
            fontWeight: 600,
            marginTop: '0.9rem',
            marginBottom: '0.5rem',
          },
          '& h4': {
            fontSize: '1.2rem',
            fontWeight: 500,
            marginTop: '0.8rem',
            marginBottom: '0.4rem',
          },
          '& h5': {
            fontSize: '1rem',
            fontWeight: 500,
            marginTop: '0.7rem',
            marginBottom: '0.4rem',
          },
          '& h6': {
            fontSize: '0.875rem',
            fontWeight: 500,
            marginTop: '0.6rem',
            marginBottom: '0.3rem',
          },

          // === Lists ===
          '& ul, & ol': {
            pl: 3,
            mb: 2,
          },
          '& ul': { listStyleType: 'disc' },
          '& ol': { listStyleType: 'decimal' },
          '& li': {
            marginBottom: '0.3rem',
            fontSize: '0.95rem',
          },

          // === Links ===
          '& a': {
            color: (theme) => theme.palette.primary.main,
            textDecoration: 'underline',
            '&:hover': {
              textDecoration: 'none',
            },
          },

          // === Text styles (bold, italic, underline) ===
          '& strong': { fontWeight: 600 },
          '& em': { fontStyle: 'italic' },
          '& u': { textDecoration: 'underline' },

          // === Alignment (ReactQuill supports alignment classes) ===
          '& .ql-align-center': { textAlign: 'center' },
          '& .ql-align-right': { textAlign: 'right' },
          '& .ql-align-justify': { textAlign: 'justify' },

          // === Code or preformatted text ===
          '& code': {
            fontFamily: 'monospace',
            backgroundColor: (theme) => theme.palette.action.hover,
            borderRadius: '4px',
            padding: '2px 4px',
            fontSize: '0.9rem',
          },

          '& pre': {
            fontFamily: 'monospace',
            backgroundColor: (theme) => theme.palette.action.hover,
            padding: '8px',
            borderRadius: '6px',
            overflowX: 'auto',
            fontSize: '0.9rem',
          },

          // === Blockquotes ===
          '& blockquote': {
            borderLeft: '4px solid',
            borderColor: (theme) => theme.palette.divider,
            pl: 2,
            color: (theme) => theme.palette.text.secondary,
            fontStyle: 'italic',
            marginBottom: '1rem',
          },
        }}
        dangerouslySetInnerHTML={{ __html: htmlContent }}
        ref={previewRef}
      />
    );
  };

  const downloadPdf = async () => {
    setIsDownload(true);
    try {
      const res: any = await getDocusealTemplate(pdfTemplateId);

      if (res?.documents && res.documents.length > 0) {
        const fileUrl = res.documents[0].url;

        // Create a temporary link to download
        const response = await fetch(fileUrl, { method: 'GET' });
        if (!response.ok) throw new Error('Failed to fetch PDF');
        const blob = await response.blob();

        // Create a temporary object URL
        const url = globalThis.URL.createObjectURL(blob);

        // Trigger download
        const link = document.createElement('a');
        link.href = url;
        link.download = previewTitle;
        document.body.appendChild(link);
        link.click();

        // Cleanup
        link.remove();
        globalThis.URL.revokeObjectURL(url);
        setIsDownload(false);
      } else {
        alert('No PDF found for this template.');
      }
    } catch (err) {
      setIsDownload(false);
      console.error('Error fetching token:', err);
    }
  };

  const cloneFullContent = (element: HTMLElement) => {
    const cloned = element.cloneNode(true) as HTMLElement;
    cloned.style.position = 'absolute';
    cloned.style.top = '-99999px';
    cloned.style.left = '0';
    cloned.style.width = element.offsetWidth + 'px';
    cloned.style.minHeight = 'auto';
    cloned.style.height = 'auto';
    cloned.style.overflow = 'visible';
    document.body.appendChild(cloned);
    return cloned;
  };

  const downloadHtml = async () => {
    if (!previewRef.current) return;
    setIsDownload(true);

    // 1. Clone full content so html2canvas captures everything
    const original = previewRef.current as HTMLElement;
    const clone = cloneFullContent(original);

    // 2. Render full clone
    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
    });

    // 3. Remove clone
    clone?.remove();

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const margin = 10;
    const imgWidth = pageWidth - margin * 2;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      pdf.addPage();
      position = heightLeft - imgHeight;
      pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(previewTitle + '.pdf');
    setIsDownload(false);
  };

  return (
    <PrimaryOffCanvas
      title={previewTitle}
      width={'717px'}
      side="right"
      open={menuState.document.previewContractPanel}
      onClose={handleCloseDrawer}
      actions={[
        {
          label: 'Download Pdf',
          onClick: () => {
            pdfTemplateId ? downloadPdf() : downloadHtml();
          },
          variant: 'primary' as const,
          type: 'submit' as const,
          disabled: isDownload,
        },
      ]}
    >
      <Card
        sx={{
          borderRadius: 3,
          boxShadow: '0px 4px 12px rgba(0,0,0,0.08)',
          width: '100%',
        }}
      >
        <CardContent sx={{ p: { xs: 1, sm: 2 } }}>
          {renderContent()}
        </CardContent>
      </Card>
    </PrimaryOffCanvas>
  );
};

export default PreviewContractPanel;
