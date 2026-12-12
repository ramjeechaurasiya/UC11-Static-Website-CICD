pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        timeout(time: 45, unit: 'MINUTES')
    }

    triggers {
        pollSCM('H/1 * * * *')
    }

    environment {
        AWS_DEFAULT_REGION = 'ap-south-1'
        VITE_APP_VERSION = '1.0.0'
    }

    stages {
        stage('Verify Tools') {
            steps {
                sh 'node --version'
                sh 'npm --version'
                sh 'aws --version'
            }
        }

        stage('Install Dependencies') {
            steps {
                dir('frontend') {
                    sh 'npm ci'
                }
            }
        }

        stage('Build Staging') {
            steps {
                dir('frontend') {
                    withEnv(['VITE_APP_ENV=STAGING']) {
                        sh '''
                            export VITE_COMMIT_SHA=$(git rev-parse --short HEAD)
                            npm run build
                            test -f dist/index.html
                        '''
                    }
                }
            }
        }

        stage('Deploy to S3 Staging') {
            steps {
                dir('frontend') {
                    sh '''
                        aws s3 sync dist/ s3://uc11-crave-staging-542701343980/ \
                          --region ap-south-1 \
                          --delete
                    '''
                }
            }
        }

        stage('Manual Approval') {
            steps {
                timeout(time: 30, unit: 'MINUTES') {
                    input(
                        message: 'Staging verified. Deploy CRAVE to Production?',
                        ok: 'Approve Production',
                        submitter: 'uc11admin'
                    )
                }
            }
        }

        stage('Build Production') {
            steps {
                dir('frontend') {
                    withEnv(['VITE_APP_ENV=PRODUCTION']) {
                        sh '''
                            export VITE_COMMIT_SHA=$(git rev-parse --short HEAD)
                            npm run build
                            test -f dist/index.html
                        '''
                    }
                }
            }
        }

        stage('Deploy to S3 Production') {
            steps {
                dir('frontend') {
                    sh '''
                        aws s3 sync dist/ s3://uc11-crave-production-542701343980/ \
                          --region ap-south-1 \
                          --delete
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'CRAVE staging and production deployment completed successfully.'
        }
        failure {
            echo 'Pipeline failed. Check the Jenkins console output.'
        }
        aborted {
            echo 'Pipeline aborted or production approval not granted.'
        }
    }
}

