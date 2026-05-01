declare module '@react-native-community/netinfo' {
  export interface NetInfoState {
    isConnected: boolean | null;
    isInternetReachable: boolean | null;
    type: string;
  }

  const NetInfo: {
    fetch(): Promise<NetInfoState>;
    addEventListener(callback: (state: NetInfoState) => void): () => void;
  };

  export default NetInfo;
}
