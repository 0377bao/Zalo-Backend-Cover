import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';


const ChatList = ({ navigation }) => {
    return (
        <View style={styles.container}>
        <Text>ChatList</Text>
        <Button
            title="Go to ChatDetail"
            onPress={() => navigation.navigate('ChatDetail')}
        />
        </View>
    );
}

export default ChatList;

const styles = StyleSheet.create({

});