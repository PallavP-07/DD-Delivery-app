import { View, Text } from 'react-native'
import React from 'react'
import GradientScreen from '../../src/components/layout/ScreenLayout'
import CommonHeader from '../../src/components/common/stackHeader'
import { router } from 'expo-router'

const PersonalDetailsForm = () => {
  return (
 <GradientScreen>
    <CommonHeader onBackPress={()=>router.back()} />
 </GradientScreen>
  )
}

export default PersonalDetailsForm