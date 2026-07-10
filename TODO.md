# TODO - Fix “analyze resume is not working”

## Step 1: Reproduce the failure
- [x] Run backend pytest (quick signal)
- [x] Capture exact collection-time exception

## Step 2: Patch
- [x] Fix failing path: backend tests require `REACT_APP_BACKEND_URL` in `/app/frontend/.env`
- [x] Add a safe fallback so tests can run in local dev without that env file


## Step 3: Validate
- [ ] Re-run backend pytest

## Step 4: Frontend sanity
- [ ] Confirm frontend calls the correct backend URL/env var and handles errors

