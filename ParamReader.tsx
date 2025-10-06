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


function ParamReader() {
  const isDarkMode = useColorScheme() === 'dark';
  const [branchData, setBranchData] = useState<any>(null);

  useEffect(() => {
    // This function would contain your actual navigation logic
    const handleBranchLink = (data: any) => {
      console.log('Navigating with data:', data);
      // Example:
      // if (data.redirectPage === 'ProfileScreen') {
      //   navigation.navigate('Profile', { userId: data.userId });
      // }
      // else if (data.redirectPage === 'ItemDetails') {
      //   navigation.navigate('ItemDetails', { itemId: data.deeplinkId });
      // }
    };

    const branchSubscription = branch.subscribe(({ error, params, uri }) => {
      if (error) {
        console.error('Error from Branch: ' + error);
        return;
      }

      console.log('Branch URI:', uri);
      console.log('Branch link params:', params);
      setBranchData(params);

      if (params) {
        // Handle Branch link parameters
        if (params['+clicked_branch_link']) {
          console.log('Branch link opened:', params);

          let userId = '';

          const canonical_identifier = params.$canonical_identifier;
          if (typeof canonical_identifier === 'string') {
            const conicalpath = canonical_identifier.split('/');
            if (conicalpath.length > 0) {
              userId = conicalpath[1];
            }
          }

          if (
            params.screen !== undefined &&
            params.screen !== null &&
            params.itemId !== undefined &&
            params.itemId !== null
          ) {
            let data = {
              redirectPage: params.screen,
              deeplinkId: params.itemId,
              userId: userId,
            };
            handleBranchLink(data);
          }

          const deeplinkPath = params.$deeplink_path;
          if (typeof deeplinkPath === 'string') {
            const path = deeplinkPath.split('/');
            let redirectPage = '';
            let redirectId = '';

            if (path.length > 0) {
              redirectPage = path[0];
              if (path.length > 1) {
                redirectId = path[1];
              }
            }

            let data = {
              redirectPage: redirectPage,
              deeplinkId: redirectId,
              userId: userId,
            };

            console.log('Branch link data:', data);
            handleBranchLink(data);
          }

        } else if (params['+non_branch_link']) {
          // Handle non-Branch links
          console.log('Non-Branch link:', uri);
        } else {
          // This might be an app open where no Branch link was clicked
          console.log('Branch initialized without a direct link click:', params);
        }
      }
    });

    // Clean up the subscription when the component unmounts
    return () => {
      branchSubscription();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppContent params={branchData} />
    </SafeAreaProvider>
  );
}

function AppContent({ params }: { params: any }) {
  const safeAreaInsets = useSafeAreaInsets();
  const hasParams = params && Object.keys(params).length > 0;

  return (
    <View style={[styles.container, { paddingTop: safeAreaInsets.top }]}>
      <Text style={styles.header}>🚀 Hola Welcome to the React Native Branch App</Text>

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

export default ParamReader;
