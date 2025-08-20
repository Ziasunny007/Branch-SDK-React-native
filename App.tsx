import React, { useEffect, useState } from 'react';
import {
  StatusBar,
  StyleSheet,
  useColorScheme,
  View,
  Text,
  ScrollView,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import branch from 'react-native-branch';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [branchParams, setBranchParams] = useState<any>(null);

  useEffect(() => {
    const branchSubscription = branch.subscribe({
      onOpenStart: ({ uri }) => {
        console.log('Opening URI:', uri);
      },
      onOpenComplete: ({ error, params, uri }) => {
        if (error) {
          console.error('Branch error:', error);
          return;
        }
        console.log('Branch link params:', params);
        setBranchParams(params);
      },
    });

  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppContent params={branchParams} />
    </SafeAreaProvider>
  );
}

function AppContent({ params }: { params: any }) {
  const safeAreaInsets = useSafeAreaInsets();

  const hasParams = params && Object.keys(params).length > 0;

  return (
    <View style={[styles.container, { paddingTop: safeAreaInsets.top }]}>
      <Text style={styles.header}>🚀 Welcome to the React Native Branch App</Text>

      {!hasParams ? (
        <Text style={styles.placeholder}>
          Open this app using a Branch deep link to see the link data displayed here.
        </Text>
      ) : (
        <>
          <Text style={styles.subheader}>🔗 Branch Link Params:</Text>
          <ScrollView style={styles.scroll}>
            <Text selectable style={styles.paramsText}>
              {JSON.stringify(params, null, 2)}
            </Text>
          </ScrollView>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    padding: 16,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
    color: '#333',
  },
  subheader: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  scroll: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 8,
  },
  paramsText: {
    fontSize: 14,
    color: '#000',
    fontFamily: 'Courier',
  },
  placeholder: {
    fontSize: 16,
    fontStyle: 'italic',
    color: '#666',
    textAlign: 'center',
  },
});

export default App;
