/**
 * Appium capabilities for Android mobile automation
 * These are passed to WebdriverIO's remote() function
 * 
 * Documentation: https://appium.io/docs/en/2.0/guides/caps/
 */

export const androidCaps = {
  // Required capabilities
  platformName: "Android",
  "appium:automationName": "UIAutomator2",
  "appium:deviceName": "Android Emulator",
  
  // App-specific capabilities
  "appium:appPackage": "com.swaglabsmobileapp",
  "appium:appActivity": ".SplashActivity",
  
  // Session capabilities
  "appium:noReset": true, // Keep user logged in between tests
  // "appium:fullReset": false, // Set to true to fully reset app before test
  
  // Optional: Add more capabilities as needed
  // "appium:autoGrantPermissions": true,
  // "appium:autoAcceptAlerts": true,
};

/**
 * Example of environment-based capabilities
 * Uncomment and use based on your needs
 */

// export const getCapabilities = (env: string = "staging") => {
//   const baseCapabilities = {
//     platformName: "Android",
//     "appium:automationName": "UIAutomator2",
//     "appium:deviceName": "Android Emulator",
//   };

//   const envSpecificCaps = {
//     staging: {
//       "appium:appPackage": "com.swaglabsmobileapp.staging",
//       "appium:appActivity": ".SplashActivity",
//     },
//     production: {
//       "appium:appPackage": "com.swaglabsmobileapp",
//       "appium:appActivity": ".SplashActivity",
//     },
//   };

//   return {
//     ...baseCapabilities,
//     ...envSpecificCaps[env as keyof typeof envSpecificCaps],
//   };
// };

