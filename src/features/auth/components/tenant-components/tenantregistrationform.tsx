import {
  Box,
  Button,
  Container,
  Grid,
  TextField,
  Typography,
} from '@mui/material';

function TenantRegistrationForm() {
  return (
    <Container style={{ padding: '2rem' }} maxWidth="md">
      <Typography variant="h4" gutterBottom>
        Create Your Business Account
      </Typography>
      <Typography variant="body1" gutterBottom>
        Welcome! Let’s get started by entering your business’s essential
        details. This information will help us personalize your account and
        provide you with the best experience possible. Just a few quick fields,
        and you’ll be on your way!
      </Typography>
      <hr className="text-500 my-5" />
      <form>
        <Typography variant="h5" gutterBottom>
          Business Details
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              label="Business Name"
              variant="outlined"
              fullWidth
              required
              id="businessname"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              label="Business Email Address"
              variant="outlined"
              fullWidth
              required
              type="email"
              id="businessemail"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              label="Business Phone Number"
              variant="outlined"
              fullWidth
              id="businessphone"
              type="number"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              label="Contact Person Name"
              variant="outlined"
              fullWidth
              required
              id="contactpersonname"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              label="Contact Person Email Address"
              variant="outlined"
              fullWidth
              required
              type="email"
              id="contactpersonemail"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              label="Contact Person Phone Number"
              variant="outlined"
              fullWidth
              required
              id="contactpersonphone"
              type="tel"
              inputProps={{ pattern: '[0-9]{3}-[0-9]{2}-[0-9]{3}' }}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Notes"
              variant="outlined"
              multiline
              rows={4}
              fullWidth
              id="notes"
            />
          </Grid>
        </Grid>
        <hr className="mt-5" />
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            borderRadius: '10px',
            height: '50px',
            mt: 3,
          }}
        >
          <Button variant="contained" color="primary" type="submit">
            Submit
          </Button>
        </Box>
      </form>
    </Container>
  );
}

export default TenantRegistrationForm;
