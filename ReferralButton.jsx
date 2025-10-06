import React, { useState } from 'react';
import { View, Button, Text, StyleSheet, Alert } from 'react-native';
import branch from 'react-native-branch';

const ReferralButton = () => {
  const [referralUrl, setReferralUrl] = useState('');

  const generateReferralLink = async () => {
    try {
      const buo = await branch.createBranchUniversalObject('referAndEarn', {
        locallyIndex: true,
        title: 'CashKaro App Referral',
        contentDescription: 'Invite your friends and earn rewards!',
        contentMetadata: {
          customMetadata: {
            r: 'john123',
            refName: 'johnDoe',
            source: 'android',
          },
        },
      });

      const linkProperties = {
        feature: 'referral',
        channel: 'app',
        campaign: 'appReferral',
      };

      const controlParams = {};

      const { url } = await buo.generateShortUrl(linkProperties, controlParams);

      setReferralUrl(url);
      Alert.alert('Referral Link Generated', url);
    } catch (error) {
      console.error('Error generating link:', error);
      Alert.alert('Error', 'Failed to generate referral link');
    }
  };

  return (
    <View style={styles.container}>
      <Button title="Generate Link Default" onPress={generateReferralLink} />
      {referralUrl !== '' && (
        <Text style={styles.linkText}>Referral Link: {referralUrl}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    margin: 20,
  },
  linkText: {
    marginTop: 10,
    color: 'blue',
  },
});

export default ReferralButton;
