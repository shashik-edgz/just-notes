const { notarize } = require('electron-notarize')

exports.default = async function notarizing(context) {
  const { electronPlatformName, appOutDir } = context
  if (electronPlatformName !== 'darwin') {
    return
  }

  const appName = context.packager.appInfo.productFilename

  // Check for required environment variables
  if (!process.env.APPLE_ID || !process.env.APPLE_ID_PASS) {
    console.log('Skipping notarization: APPLE_ID and APPLE_ID_PASS environment variables not set')
    return
  }

  console.log('Notarizing app...')

  try {
    await notarize({
      appBundleId: 'com.officenote.app',
      appPath: `${appOutDir}/${appName}.app`,
      appleId: process.env.APPLE_ID,
      appleIdPassword: process.env.APPLE_ID_PASS,
      teamId: process.env.APPLE_TEAM_ID
    })
    console.log('Notarization completed')
  } catch (error) {
    console.error('Notarization failed:', error)
    throw error
  }
}