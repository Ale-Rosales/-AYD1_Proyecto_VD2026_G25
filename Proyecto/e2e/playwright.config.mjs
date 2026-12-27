import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir:'./tests',
  workers:1,
  retries:0,
  timeout:90000,
  expect:{timeout:15000},
  reporter:[['list'],['html',{open:'never'}]],
  use:{actionTimeout:20000,baseURL:process.env.E2E_URL??'http://localhost:8080',timezoneId:'America/Guatemala',trace:'retain-on-failure',screenshot:'only-on-failure',acceptDownloads:true}
});
