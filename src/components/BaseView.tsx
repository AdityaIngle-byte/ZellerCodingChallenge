import { StyleSheet, View } from 'react-native'
import React from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BaseView = ({ children }: { children: React.ReactNode }) => {
    const insets = useSafeAreaInsets();
  return (
    <View style={[styles.safeAreaPadding,{ paddingTop: insets.top }]}>
      {children}
    </View>
  )
}

export default BaseView

const styles = StyleSheet.create({
    safeAreaPadding : {
       padding : 10
    }
})