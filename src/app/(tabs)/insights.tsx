import { View, Text } from 'react-native'
import { styled } from "nativewind";
import { SafeAreaView as SafeArea } from "react-native-safe-area-context";

const SafeAreaView = styled(SafeArea);
export default function Insights() {
  return (
    <SafeAreaView className='flex-1 bg-background p-5'>
      <Text>insights</Text>
    </SafeAreaView>
  )
}