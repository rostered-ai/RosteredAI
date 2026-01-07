import { Grid } from '@mui/material';
import { NavLink } from 'react-router-dom';
import { AppPageLayoutProps } from './type';

export function AppPageLayout({
  breadcrumbs,
  header,
  sidebar,
  children,
}: Readonly<AppPageLayoutProps>) {
  return (
    <div className="inner-page-container inner-page-container-padding">
      <div className="staff-header-breadcrumb breadcrumb-sticky">
        <ul className="breadcrumb pt-[20px]">
          {breadcrumbs.map((item, index) => (
            <li
              key={item.label}
              className={index === breadcrumbs.length - 1 ? 'selected' : ''}
            >
              {item.path ? (
                <NavLink to={item.path}>{item.label}</NavLink>
              ) : (
                item.label
              )}
            </li>
          ))}
        </ul>
        <div className="page-header">{header}</div>
      </div>

      {/* Sidebar + Main Content */}
      <div className="staff-info-container">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid item xs={12} sm={4} md={4} lg={4} xl={3}>
            {sidebar}
          </Grid>
          <Grid item xs={12} sm={8} md={8} lg={8} xl={9}>
            {children}
          </Grid>
        </Grid>
      </div>
    </div>
  );
}
