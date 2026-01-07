export const cssHandler = {
  container: {
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    display: 'inline-flex',
    gap: 20,
  },
  item: {
    alignSelf: 'stretch',
    height: 40,
    padding: '8px 15px',
    display: 'inline-flex',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: 20,
  },
  box: {
    background: 'white',
    borderRadius: 10,
    border: '1px #222222 solid',
    height: 40,
  },
  text: {
    textAlign: 'center',
    color: '#222222',
    fontSize: 14,
    fontFamily: 'DM Sans',
    fontWeight: 600,
    textTransform: 'capitalize',
    wordWrap: 'break-word',
  },
  arrow: {
    width: 12.73,
    height: 7.78,
    background: '#01ADEF',
  },
};

export const options = [
  { label: 'Select Location', width: 167.73 },
  { label: 'Select Area', width: 140.73 },
  // { label: 'Select Award Tags', width: 185.73 },
  // { label: 'Select Permission', width: 182.73 },
  // { label: 'Select Qualification', width: 194.73 },
  // { label: 'Select Pay Group', width: 178.73 },
  // { label: 'Select Positions', width: 170.73 },
  // { label: 'Select Payroll ID', width: 170.73 },
];


export const optionsForStaffOnboard = [
  { label: 'Select Area', width: 167.73 },
  { label: 'Select Status', width: 140.73 },
  { label: 'Payroll Status', width: 185.73 },
];
