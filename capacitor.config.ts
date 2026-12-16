import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'io.github.diegosr01.lyra',
  appName: 'Lyra',
  webDir: 'dist',
  android: {
    backgroundColor: '#F4ECD8',
  },
  plugins: {
    CapacitorSQLite: {
      androidIsEncryption: false,
    },
  },
}

export default config
